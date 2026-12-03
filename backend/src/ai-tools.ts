// The AI tools of Study Log (project-standards#711, ADR-0017). shared-ai lists and calls them over /internal/tools;
// standard/tools.ts checks the signed call, the scope, and writes the audit row.
import { z } from 'zod/v4';

import { calendarDate } from './dates.js';
import { HttpError, serviceDate } from './standard/http.js';
import { defineTool } from './standard/tools.js';
import { type Db, listStudyLogs } from './study-logs.js';
import { todaySummary } from './today-summary.js';

const day = calendarDate(z.string(), 'Use the YYYY-MM-DD format');

// An AI answer is appended after a blank line and never replaces what is there (#551).
export const memoLimit = 50000;
export const attemptNoteLimit = 2000;

const appendText = (max: number) =>
  z
    .string({ error: 'The text format is invalid' })
    .trim()
    .min(1, 'The text must not be empty')
    .max(max, `The text must be at most ${max} characters`);

const appendMemoInput = z.object({
  studyLogId: z.int().min(1),
  text: appendText(memoLimit),
});

const appendCodingMemoInput = z.object({
  problemId: z.int().min(1),
  text: appendText(memoLimit),
});

const appendAttemptNoteInput = z.object({
  attemptId: z.int().min(1),
  text: appendText(attemptNoteLimit),
});

// One UPDATE: it locks the row, so two appends cannot both pass the limit check. Table and column come from the
// two callers below, never from input.
async function append(
  db: Db,
  p: {
    table: string;
    column: string;
    limit: number;
    id: number;
    add: string;
    label: string;
    // The table keeps an updated_at that a change moves.
    touch?: boolean;
  },
) {
  const joined = `CASE WHEN ${p.column} = '' THEN $2 ELSE ${p.column} || E'\\n\\n' || $2 END`;
  const { rows } = await db.query<{ id: number; length: number }>(
    `UPDATE ${p.table} SET ${p.column} = ${joined}${p.touch ? ', updated_at = now()' : ''} WHERE id = $1 AND length(${joined}) <= $3 RETURNING id, length(${p.column}) AS length`,
    [p.id, p.add, p.limit],
  );
  if (rows[0])
    return { id: Number(rows[0].id), length: Number(rows[0].length), added: p.add.length };
  const found = await db.query(`SELECT 1 FROM ${p.table} WHERE id = $1`, [p.id]);
  if (!found.rowCount) throw new HttpError(404, `The ${p.label} was not found`);
  throw new HttpError(400, `The ${p.label} would pass ${p.limit} characters; nothing was saved`);
}

// A tool never returns the whole history: at most 100 logs per call, newest first.
const listInput = z.object({
  from: day.optional(),
  to: day.optional(),
  textbookId: z.int().min(1).optional(),
  limit: z.int().min(1).max(100).default(20),
});

export const tools = [
  defineTool({
    name: 'today_summary',
    description:
      "Today's figures of this app for the home screen: a headline, up to 4 label/value pairs, whether anything was recorded, and the app path to open. Counts only; no names, titles or notes.",
    input: z.object({ date: z.iso.date().optional() }),
    access: 'read',
    action: 'read',
    entity: 'summary',
    run: async ({ date }, { db }: { db: Db }) => ({
      result: await todaySummary(db, date ?? serviceDate()),
    }),
  }),
  defineTool({
    name: 'list_study_logs',
    description:
      'List the study logs (at most 100, default 20), newest first, with textbook, chapter, minutes, status, understanding and memo. Optionally only a date range (YYYY-MM-DD) or one textbook.',
    input: listInput,
    access: 'read',
    action: 'read',
    entity: 'study_log',
    run: async (input, { db }: { db: Db }) => ({
      result: await listStudyLogs(db, { ...input, date: undefined, q: undefined }),
    }),
  }),
  defineTool({
    name: 'append_study_log_memo',
    description:
      'Append text (an explanation or answer worth keeping) to the end of one study log memo, after a blank line. It never overwrites the memo, and it is refused if the memo would pass 50,000 characters. Find the study log id with list_study_logs first. Ask the user before saving.',
    input: appendMemoInput,
    access: 'write',
    action: 'update',
    entity: 'study_log',
    run: async ({ studyLogId, text }, { db }: { db: Db }) => {
      const done = await append(db, {
        table: 'study_logs',
        column: 'memo',
        limit: memoLimit,
        id: studyLogId,
        add: text,
        label: 'study log',
      });
      const summary = { addedCharacters: done.added, memoLength: done.length };
      return { result: { studyLogId: done.id, ...summary }, entityId: done.id, after: summary };
    },
  }),
  defineTool({
    name: 'append_exercise_attempt_note',
    description:
      'Append text (a hint, reasoning or worked solution) to the end of the note of one textbook exercise attempt, after a blank line. It never overwrites the note, and it is refused if the note would pass 2,000 characters. The attempt id is the id of a recorded attempt. Ask the user before saving.',
    input: appendAttemptNoteInput,
    access: 'write',
    action: 'update',
    entity: 'exercise_attempt',
    run: async ({ attemptId, text }, { db }: { db: Db }) => {
      const done = await append(db, {
        table: 'exercise_attempts',
        column: 'note',
        limit: attemptNoteLimit,
        id: attemptId,
        add: text,
        label: 'exercise attempt',
      });
      const summary = { addedCharacters: done.added, noteLength: done.length };
      return { result: { attemptId: done.id, ...summary }, entityId: done.id, after: summary };
    },
  }),
  defineTool({
    name: 'append_coding_problem_memo',
    description:
      'Append text (an explanation, approach or worked solution, in Markdown) to the end of the memo of one algorithm problem, after a blank line. It never overwrites the memo, and it is refused if the memo would pass 50,000 characters. The problem id is the id of a problem on the Algorithms page. Ask the user before saving.',
    input: appendCodingMemoInput,
    access: 'write',
    action: 'update',
    entity: 'coding_problem',
    run: async ({ problemId, text }, { db }: { db: Db }) => {
      const done = await append(db, {
        table: 'coding_problems',
        column: 'memo',
        limit: memoLimit,
        id: problemId,
        add: text,
        label: 'algorithm problem',
        touch: true,
      });
      const summary = { addedCharacters: done.added, memoLength: done.length };
      return { result: { problemId: done.id, ...summary }, entityId: done.id, after: summary };
    },
  }),
];
