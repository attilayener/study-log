import type { Pool } from 'pg';

import { type CodingSite, defaultUrl } from './coding-problems.js';

// The problem tables of the Algorithms page (#555): every goal list item and every recorded
// problem, once each (they share site and key), with the tier, the curriculum order, the stage and
// topic of the goal list, and the latest attempt as the status.
export type TableRow = {
  site: CodingSite;
  problemKey: string;
  title: string;
  url: string | null;
  level: number | null;
  // The place in the goal list, or null for a recorded problem that no list names.
  order: number | null;
  stage: string;
  topic: string;
  // When an extra problem is good to solve (#558), or empty.
  whenToSolve: string;
  problemId: number | null;
  attemptCount: number;
  // Whether an attempt has answer code (#557).
  hasCode: boolean;
  // The result and the day of the latest attempt.
  status: 'solved' | 'partial' | 'failed' | null;
  solvedOn: string | null;
};

type Db = Pick<Pool, 'query'>;

export async function codingTable(db: Db): Promise<TableRow[]> {
  // A problem in two lists keeps the place it has in the list made first.
  const { rows } = await db.query<TableRow>(
    `WITH listed AS (
       SELECT DISTINCT ON (i.site, i.problem_key)
              i.site, i.problem_key, i.title, i.group_name, i.topic, i.level, i.list_id, i.position,
              i.when_to_solve
       FROM coding_goal_items i
       ORDER BY i.site, i.problem_key, i.list_id, i.position
     ), merged AS (
       SELECT COALESCE(l.site, p.site) AS site, COALESCE(l.problem_key, p.problem_key) AS problem_key,
              COALESCE(p.title, l.title) AS title, p.url, COALESCE(l.level, p.level) AS level,
              l.list_id, l.position, COALESCE(l.group_name, '') AS stage, COALESCE(l.topic, '') AS topic, COALESCE(l.when_to_solve, '') AS when_to_solve,
              p.id AS problem_id
       FROM listed l
       FULL JOIN coding_problems p ON p.site = l.site AND p.problem_key = l.problem_key
     )
     SELECT m.site, m.problem_key AS "problemKey", m.title, m.url, m.level,
            CASE WHEN m.list_id IS NULL THEN NULL ELSE m.position END AS "order",
            m.stage, m.topic, m.when_to_solve AS "whenToSolve", m.problem_id AS "problemId",
            COALESCE(s.count, 0)::int AS "attemptCount",
            EXISTS (SELECT 1 FROM coding_attempts c WHERE c.problem_id = m.problem_id AND c.code <> '') AS "hasCode",
            s.result AS status,
            to_char(s.attempt_date, 'YYYY-MM-DD') AS "solvedOn"
     FROM merged m
     LEFT JOIN LATERAL (
       SELECT (SELECT count(*) FROM coding_attempts WHERE problem_id = m.problem_id) AS count,
              a.result, a.attempt_date
       FROM (SELECT 1) one
       LEFT JOIN LATERAL (
         SELECT result, attempt_date FROM coding_attempts WHERE problem_id = m.problem_id
         ORDER BY attempt_date DESC, id DESC LIMIT 1) a ON true) s ON true
     ORDER BY m.list_id NULLS LAST, m.position, m.problem_id NULLS LAST, m.problem_key`,
  );
  return rows.map((row) => ({ ...row, url: row.url ?? defaultUrl(row.site, row.problemKey) }));
}

// What to learn first for a stage and topic (#558), from the stage summary sheet.
export type TopicNote = { stage: string; topic: string; learnFirst: string };

export async function topicNotes(db: Db): Promise<TopicNote[]> {
  const { rows } = await db.query<TopicNote>(
    `SELECT group_name AS stage, topic, learn_first AS "learnFirst"
     FROM coding_topic_notes ORDER BY position, id`,
  );
  return rows;
}
