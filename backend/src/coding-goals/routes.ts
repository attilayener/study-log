import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod/v4';

import { auditChange } from '../audit-log.js';
import {
  guessMapping,
  type Mapping,
  mapRows,
  maxSheetRows,
  readSummary,
  summaryColumns,
} from '../coding-goal-import.js';
import { inTransaction } from '../sql.js';
import { HttpError, parseId } from '../standard/http.js';
import { deleteList, upsertTopicNotes } from './queries.js';
import { dateQuery, importFields, mappingInput, oneLine } from './schemas.js';
import { dayView, importGoals, listDetail, overview, plan } from './service.js';
import { readSheets, receive, type WorkbookReader } from './upload.js';

// /api/coding/goals (#425): goal lists imported from an Excel file.
export function codingGoalRoutes(pool: Pool, read: WorkbookReader, today: () => string) {
  const router = Router();

  // Step 1: what is in the file, so the screen can offer the sheets and the guessed columns.
  router.post('/inspect', async (req, res) => {
    const sheets = await readSheets(read, await receive(req, res));
    res.json({
      sheets: sheets.map((sheet) => ({
        name: sheet.name,
        headers: sheet.rows[0] ?? [],
        rowCount: Math.max(0, sheet.rows.length - 1),
        tooLong: sheet.rows.length - 1 > maxSheetRows,
        preview: sheet.rows.slice(1, 4),
        mapping: guessMapping(sheet.rows[0] ?? []),
        // The stage summary sheet (#558): imported as topic notes, not as problems.
        summary: summaryColumns(sheet.rows[0] ?? []) !== undefined,
      })),
    });
  });

  // The notes of the stage summary sheet ("먼저 익힐 것"), one per stage and topic (#558). Sending
  // the file again updates the notes in place.
  router.post('/summary', async (req, res) => {
    const file = await receive(req, res);
    const { sheet: sheetName } = z.object({ sheet: oneLine('sheet name', 100) }).parse(req.body);
    const sheet = (await readSheets(read, file)).find((candidate) => candidate.name === sheetName);
    if (!sheet) throw new HttpError(400, 'The workbook has no sheet with that name');
    const notes = readSummary(sheet.rows);
    if (!notes)
      throw new HttpError(400, 'This sheet has no stage, topic and "learn first" columns');
    if (notes.length === 0) throw new HttpError(400, 'The sheet has no topic notes to import');
    await inTransaction(pool, async (client) => {
      await upsertTopicNotes(client, notes);
      await auditChange(req, res, client, 'update', 'coding_topic_notes', 0, {
        topics: notes.length,
      });
    });
    res.json({ topics: notes.length });
  });

  // Step 2 (dryRun) shows what would happen; the same request without it does it.
  router.post('/import', async (req, res) => {
    const file = await receive(req, res);
    const fields = importFields.parse(req.body);
    let mapping: Mapping;
    try {
      mapping = mappingInput.parse(JSON.parse(fields.mapping));
    } catch {
      throw new HttpError(400, 'The column mapping format is invalid');
    }
    if (mapping.key === undefined && mapping.url === undefined)
      throw new HttpError(400, 'Choose the column that holds the problem number or link');
    const sheets = await readSheets(read, file);
    const sheet = sheets.find((candidate) => candidate.name === fields.sheet);
    if (!sheet) throw new HttpError(400, 'The workbook has no sheet with that name');
    if (sheet.rows.length - 1 > maxSheetRows)
      throw new HttpError(
        400,
        `The sheet has more than ${maxSheetRows.toLocaleString('en-US')} rows`,
      );
    const mapped = mapRows(sheet.rows, mapping, fields.site);
    const dry = fields.dryRun === '1' || fields.dryRun === 'true';
    if (dry) return void res.json({ plan: (await plan(pool, fields.name, mapped)).summary });
    if (mapped.items.length === 0)
      throw new HttpError(400, 'No row of the sheet can be imported. Check the column mapping');

    const result = await inTransaction(pool, (client) =>
      importGoals(
        client,
        { name: fields.name, targetDate: fields.targetDate, mapped },
        (action, listId, detail) =>
          auditChange(req, res, client, action, 'coding_goal_list', listId, detail),
      ),
    );
    res.status(result.created ? 201 : 200).json({ id: result.listId, plan: result.plan });
  });

  router.get('/', async (_req, res) => {
    res.json({ lists: await overview(pool, today()) });
  });

  // Before '/:id', where 'today' would be read as a list id.
  router.get('/today', async (req, res) => {
    const { date } = dateQuery.parse(req.query);
    const day = date ?? today();
    res.json({ date: day, lists: await dayView(pool, day) });
  });

  router.get('/:id', async (req, res) => {
    const detail = await listDetail(pool, parseId(req.params.id, 'goal list'), today());
    if (!detail) return void res.status(404).json({ error: 'Goal list not found' });
    res.json(detail);
  });

  router.delete('/:id', async (req, res) => {
    const id = parseId(req.params.id, 'goal list');
    const deleted = await inTransaction(pool, async (client) => {
      const name = await deleteList(client, id);
      if (name === undefined) return false;
      await auditChange(req, res, client, 'delete', 'coding_goal_list', id, { name });
      return true;
    });
    if (!deleted) return void res.status(404).json({ error: 'Goal list not found' });
    res.status(204).end();
  });

  return router;
}
