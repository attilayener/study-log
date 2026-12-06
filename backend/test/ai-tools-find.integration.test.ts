import assert from 'node:assert/strict';
import { generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { test } from 'node:test';

import { Pool } from 'pg';

import { createApp } from '../src/app.js';

// #687: the AI assistant finds an algorithm problem by site and number (or title) and finds the
// exercise attempts it should append a note to, instead of asking the user for the database id.
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
const owner = `owner-${randomUUID()}`;
function token(scope: string, tool: string) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: 'EdDSA', typ: 'JWT' })}.${b64({ iss: 'shared-ai', aud: 'study-log', sub: owner, client: 'stdio', scope, tool, jti: randomUUID(), iat: now, exp: now + 60 })}`;
  return `${body}.${sign(null, Buffer.from(body), privateKey).toString('base64url')}`;
}

test(
  'AI tools find coding problems and exercise attempts',
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const pool = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
    const toolsPublicKey = publicKey.export({ type: 'spki', format: 'pem' }).toString();
    const server = createApp(pool, { toolsPublicKey }).listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => server.once('listening', resolve));
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const call = (name: string, body: unknown, scope = 'study-log:read') =>
      fetch(`http://127.0.0.1:${address.port}/internal/tools/${name}`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${token(scope, name)}`,
        },
        body: JSON.stringify(body),
      });
    const marker = `AI-${randomUUID()}`;
    // Random keys keep reruns and parallel test files from matching each other's rows.
    const bojKey = String(100000 + Math.floor(Math.random() * 899999));
    const leetcodeKey = `two-sum-${randomUUID().slice(0, 8).toLowerCase()}`;
    const book = await pool.query<{ id: number }>(
      'INSERT INTO textbooks (title) VALUES ($1) RETURNING id',
      [marker],
    );
    const bookId = book.rows[0].id;
    const chapter = await pool.query<{ id: number }>(
      `INSERT INTO textbook_contents (textbook_id, parent_id, position, number, title)
       VALUES ($1, NULL, 0, '1', 'Chapter 1') RETURNING id`,
      [bookId],
    );
    const chapterId = chapter.rows[0].id;
    const exercises = [];
    for (const number of ['1', '2']) {
      const { rows } = await pool.query<{ id: number }>(
        `INSERT INTO exercises (textbook_id, content_id, number, body) VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [bookId, chapterId, number, `Exercise ${number} ${marker}`],
      );
      exercises.push({ number, id: rows[0].id });
    }
    for (const [index, attempt] of [
      { exercise: '1', date: '2041-01-05', result: 'wrong', note: 'first try' },
      { exercise: '1', date: '2041-02-05', result: 'correct', note: 'second try' },
      { exercise: '2', date: '2041-03-05', result: 'correct', note: '' },
    ].entries()) {
      const exercise = exercises.find((row) => row.number === attempt.exercise);
      await pool.query(
        `INSERT INTO exercise_attempts (exercise_id, attempt_date, result, hint_used, note)
         VALUES ($1, $2, $3, $4, $5)`,
        [exercise!.id, attempt.date, attempt.result, index === 0, attempt.note],
      );
    }
    const problems: { site: string; key: string; title: string; id: number }[] = [];
    for (const problem of [
      { site: 'baekjoon', key: bojKey, title: `A+B ${marker}` },
      { site: 'leetcode', key: leetcodeKey, title: `Two Sum ${marker}` },
      { site: 'other', key: `custom-${marker}`, title: `Custom problem ${marker}` },
    ]) {
      const { rows } = await pool.query<{ id: number }>(
        `INSERT INTO coding_problems (site, problem_key, title, memo)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [problem.site, problem.key, problem.title, `memo of ${problem.key}`],
      );
      problems.push({ ...problem, id: rows[0].id });
    }
    const baekjoon = problems.find((problem) => problem.site === 'baekjoon')!;
    const leetcode = problems.find((problem) => problem.site === 'leetcode')!;
    try {
      // An exact site and key find the problem, with its memo.
      const byKey = await call('list_coding_problems', {
        site: 'baekjoon',
        problemKey: bojKey,
      });
      assert.equal(byKey.status, 200);
      const found = ((await byKey.json()) as { result: { id: number; memo: string }[] }).result;
      assert.deepEqual(
        found.map((row) => row.id),
        [baekjoon.id],
      );
      assert.equal(found[0].memo, `memo of ${baekjoon.key}`);

      // LeetCode keys match case-insensitively, like the stored lower-case key.
      const upper = await call('list_coding_problems', {
        site: 'leetcode',
        problemKey: leetcode.key.toUpperCase(),
      });
      assert.equal(
        (((await upper.json()) as { result: { id: number }[] }).result ?? [])[0]?.id,
        leetcode.id,
      );

      // A search term matches the title and the key; the limit holds.
      const searched = await call('list_coding_problems', { q: marker, limit: 2 });
      assert.equal(searched.status, 200);
      const hits = ((await searched.json()) as { result: { id: number }[] }).result;
      assert.equal(hits.length, 2);
      assert.ok(hits.every((row) => problems.some((problem) => problem.id === row.id)));

      // A bad site or a limit past 100 is refused; the write scope is not enough for a read tool.
      assert.equal((await call('list_coding_problems', { site: 'boj' })).status, 400);
      assert.equal((await call('list_coding_problems', { limit: 101 })).status, 400);
      assert.equal(
        (await call('list_coding_problems', {}, 'study-log:write')).status,
        403,
      );

      // Attempts come back newest first and can be narrowed to one exercise or one textbook.
      const all = await call('list_exercise_attempts', { textbookId: bookId });
      assert.equal(all.status, 200);
      const attempts = (
        (await all.json()) as {
          result: {
            id: number;
            exerciseId: number;
            exerciseNumber: string;
            date: string;
            result: string;
            hintUsed: boolean;
            note: string;
          }[];
        }
      ).result;
      assert.equal(attempts.length, 3);
      assert.deepEqual(
        attempts.map((row) => row.date),
        ['2041-03-05', '2041-02-05', '2041-01-05'],
      );
      assert.equal(attempts[0].exerciseNumber, '2');
      assert.equal(attempts[2].hintUsed, true);
      assert.equal(attempts[2].note, 'first try');
      const byNumber = await call('list_exercise_attempts', {
        exerciseNumber: '1',
        textbookId: bookId,
      });
      assert.deepEqual(
        ((await byNumber.json()) as { result: { date: string }[] }).result.map((row) => row.date),
        ['2041-02-05', '2041-01-05'],
      );
      const byExercise = await call('list_exercise_attempts', {
        exerciseId: exercises.find((row) => row.number === '2')!.id,
      });
      assert.equal(
        ((await byExercise.json()) as { result: unknown[] }).result.length,
        1,
      );
      assert.equal((await call('list_exercise_attempts', { exerciseId: 0 })).status, 400);
      assert.equal((await call('list_exercise_attempts', { limit: 101 })).status, 400);
      assert.equal(
        (await call('list_exercise_attempts', {}, 'study-log:write')).status,
        403,
      );

      const audits = (
        await pool.query<{ tool: string; action: string; entity: string; result: string }>(
          "SELECT tool, action, entity, result FROM audit_log WHERE actor_id = $1 ORDER BY id",
          [owner],
        )
      ).rows;
      assert.deepEqual(
        audits.map((row) => [row.tool, row.action, row.entity, row.result]),
        [
          ['list_coding_problems', 'read', 'coding_problem', 'ok'],
          ['list_coding_problems', 'read', 'coding_problem', 'ok'],
          ['list_coding_problems', 'read', 'coding_problem', 'ok'],
          ['list_coding_problems', 'read', 'coding_problem', 'error'],
          ['list_coding_problems', 'read', 'coding_problem', 'error'],
          ['list_coding_problems', 'read', 'coding_problem', 'denied'],
          ['list_exercise_attempts', 'read', 'exercise_attempt', 'ok'],
          ['list_exercise_attempts', 'read', 'exercise_attempt', 'ok'],
          ['list_exercise_attempts', 'read', 'exercise_attempt', 'ok'],
          ['list_exercise_attempts', 'read', 'exercise_attempt', 'error'],
          ['list_exercise_attempts', 'read', 'exercise_attempt', 'error'],
          ['list_exercise_attempts', 'read', 'exercise_attempt', 'denied'],
        ],
      );
    } finally {
      await pool.query('DELETE FROM textbooks WHERE id = $1', [bookId]);
      await pool.query('DELETE FROM coding_problems WHERE id = ANY($1::bigint[])', [
        problems.map((problem) => problem.id),
      ]);
      server.close();
      await pool.end();
    }
  },
);
