import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Pool } from 'pg';

import { withApi } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;

type Row = {
  site: string;
  problemKey: string;
  title: string;
  url: string | null;
  level: number | null;
  order: number | null;
  stage: string;
  topic: string;
  problemId: number | null;
  attemptCount: number;
  status: string | null;
  solvedOn: string | null;
};

// Requires a dedicated test DB with database/migrations applied. Skipped (not passed) without it.
test(
  'the problem table lists goal items and recorded problems once each, in curriculum order',
  { skip: !url },
  async (t) => {
    const pool = new Pool({ connectionString: url });
    const cleanup = async () => {
      await pool.query(`DELETE FROM coding_goal_lists WHERE name LIKE 'zz-table-%'`);
      await pool.query(`DELETE FROM coding_problems WHERE problem_key LIKE 'zz-table-%'`);
    };
    await cleanup();
    t.after(async () => {
      await cleanup();
      await pool.end();
    });
    const lists = await pool.query<{ id: number }>(
      `INSERT INTO coding_goal_lists (name) VALUES ('zz-table-a'), ('zz-table-b') RETURNING id`,
    );
    const [a, b] = lists.rows.map((row) => row.id);
    const item = (
      list: number,
      key: string,
      title: string,
      level: number | null,
      position: number,
    ) =>
      pool.query(
        `INSERT INTO coding_goal_items (list_id, site, problem_key, title, group_name, topic, level, position)
         VALUES ($1, 'other', $2, $3, 'Stage 1', 'Math', $4, $5)`,
        [list, key, title, level, position],
      );
    // The order of the list is the order of the rows: position 1 comes before 5.
    await item(a!, 'zz-table-5', 'Fifth', 6, 5);
    await item(a!, 'zz-table-1', 'First', 1, 1);
    await item(a!, 'zz-table-3', 'Third', null, 3);
    // In both lists: shown once, at the place the first list gives it.
    await item(b!, 'zz-table-1', 'First again', 1, 0);
    // Recorded but in no list.
    const problems = await pool.query<{ id: number }>(
      `INSERT INTO coding_problems (site, problem_key, title, level)
       VALUES ('other', 'zz-table-1', 'First', 1), ('other', 'zz-table-loose', 'Loose', 11)
       RETURNING id`,
    );
    const [first, loose] = problems.rows.map((row) => row.id);
    await pool.query(
      `INSERT INTO coding_attempts (problem_id, attempt_date, result)
       VALUES ($1, '2098-06-01', 'failed'), ($1, '2098-06-02', 'partial'), ($2, '2098-06-03', 'solved')`,
      [first, loose],
    );

    await withApi(pool, async (call) => {
      const { status, data } = await call('/api/coding/table');
      assert.equal(status, 200);
      const rows = (data.problems as Row[]).filter((row) => row.problemKey.startsWith('zz-table-'));
      assert.deepEqual(
        rows.map((row) => row.problemKey),
        ['zz-table-1', 'zz-table-3', 'zz-table-5', 'zz-table-loose'],
      );
      const [one, three, five, other] = rows;
      assert.equal(one!.title, 'First', 'the recorded problem gives the title');
      assert.equal(one!.order, 1);
      assert.equal(one!.level, 1);
      assert.equal(one!.stage, 'Stage 1');
      assert.equal(one!.topic, 'Math');
      assert.equal(one!.problemId, first);
      assert.equal(one!.attemptCount, 2);
      assert.equal(one!.status, 'partial', 'the latest attempt is the status');
      assert.equal(one!.solvedOn, '2098-06-02');
      assert.equal(three!.level, null);
      assert.equal(three!.status, null, 'not tried');
      assert.equal(three!.problemId, null);
      assert.equal(three!.attemptCount, 0);
      assert.equal(five!.level, 6);
      assert.equal(other!.order, null);
      assert.equal(other!.level, 11);
      assert.equal(other!.status, 'solved');
    });
  },
);

test('a Baekjoon problem links to its page on acmicpc.net', { skip: !url }, async (t) => {
  const pool = new Pool({ connectionString: url });
  const cleanup = () => pool.query(`DELETE FROM coding_problems WHERE problem_key = '9997'`);
  await cleanup();
  t.after(async () => {
    await cleanup();
    await pool.end();
  });
  await pool.query(
    `INSERT INTO coding_problems (site, problem_key, title) VALUES ('baekjoon', '9997', 'Link')`,
  );
  await withApi(pool, async (call) => {
    const { data } = await call('/api/coding/table');
    const row = (data.problems as Row[]).find((r) => r.problemKey === '9997');
    assert.equal(row?.url, 'https://www.acmicpc.net/problem/9997');
  });
});
