import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod/v4';

// The top bar search over this app's records (project-standards docs/directory-rules.md, "Content search").
// `GET /api/search?q=` answers { results } with at most 20 records, newest first: study logs, textbooks, textbook
// contents, exercises, retrospectives, coding problems and schedules. A record matches when every word of the
// query appears, ignoring case, in its text.

/** What `GET /api/search` sends. */
export const contentSearchResponse = z.object({
  results: z.array(
    z.object({
      title: z.string(),
      href: z.string(),
      kind: z.literal('content'),
      snippet: z.string(),
    }),
  ),
});

const MAX_RESULTS = 20;
const MAX_QUERY_LENGTH = 100;
const MAX_TITLE_LENGTH = 80;

const queryMessage = 'Search term must be 1 to 100 characters';
export const contentSearchQuery = z.strictObject(
  {
    q: z
      .string({ error: queryMessage })
      .trim()
      .refine((value) => value.length >= 1 && value.length <= MAX_QUERY_LENGTH, queryMessage)
      .refine(
        (value) => !value.includes('\0'),
        'Search term contains a character that is not allowed',
      ),
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? 'The search request contains an unknown filter'
        : queryMessage,
  },
);

/** One ILIKE pattern per word; a backslash, % and _ in a word match literally. */
export const wordPatterns = (query: string) =>
  query
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `%${word.replace(/[\\%_]/g, '\\$&')}%`);

const flat = (column: string) => `left(regexp_replace(${column}, '\\s+', ' ', 'g'), 80)`;

// Each branch: a sort time, a title, the screen path, a snippet and the text the words are looked up in.
// The app has one address per page, not per record, so a textbook, content or exercise opens the Textbooks page.
const BRANCHES = `
  SELECT l.updated_at AS recorded, 'l' || l.id AS key,
         coalesce(nullif(${flat('l.memo')}, ''), 'Study log ' || l.study_date) AS title,
         '/?edit=' || l.id AS path,
         'Study log · ' || l.study_date || ' · ' || l.status AS snippet,
         l.memo AS haystack
    FROM study_logs l
  UNION ALL
  SELECT updated_at, 't' || id, title, '/textbooks',
         concat_ws(' · ', 'Textbook', nullif(author, ''), nullif(edition, '')),
         concat_ws(' ', title, author, edition)
    FROM textbooks
  UNION ALL
  SELECT c.updated_at, 'c' || c.id, c.title, '/textbooks',
         'Content · ' || t.title, concat_ws(' ', c.number, c.title)
    FROM textbook_contents c JOIN textbooks t ON t.id = c.textbook_id
  UNION ALL
  SELECT e.updated_at, 'e' || e.id, coalesce(nullif(${flat('e.body')}, ''), 'Exercise ' || e.number),
         '/textbooks', 'Exercise ' || e.number || ' · ' || t.title, concat_ws(' ', e.number, e.body)
    FROM exercises e JOIN textbooks t ON t.id = e.textbook_id
  UNION ALL
  SELECT updated_at, 'r' || id, ${flat('body')}, '/retrospectives',
         'Retrospective · ' || kind || ' · ' || period_start, body
    FROM retrospectives
  UNION ALL
  SELECT updated_at, 'p' || id, title, '/coding', 'Coding problem · ' || site,
         concat_ws(' ', title, problem_key)
    FROM coding_problems
  UNION ALL
  SELECT updated_at, 's' || id, title, '/schedules', 'Schedule · ' || start_date, title
    FROM schedules`;

type Row = { title: string; path: string; snippet: string };

export function contentSearchRoutes(pool: Pool) {
  const router = Router();
  router.get('/', async (req, res) => {
    const { q } = contentSearchQuery.parse(req.query);
    const { rows } = await pool.query<Row>(
      `SELECT title, path, snippet FROM (${BRANCHES}) AS records
        WHERE haystack ILIKE ALL ($1::text[])
        ORDER BY recorded DESC, key DESC LIMIT ${MAX_RESULTS}`,
      [wordPatterns(q)],
    );
    res.json({
      results: rows.map((row) => ({
        title:
          row.title.length > MAX_TITLE_LENGTH
            ? `${row.title.slice(0, MAX_TITLE_LENGTH - 1)}…`
            : row.title,
        href: row.path,
        kind: 'content',
        snippet: row.snippet,
      })),
    });
  });
  return router;
}
