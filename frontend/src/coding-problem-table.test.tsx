import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { type TableRow, tierGroupOf } from './coding';
import { CodingProblems } from './coding-problems';
import { type Answer, fakeApi, type Sent } from './test/fake-api';
import { render } from './test/render';

// jsdom has no ResizeObserver; the Radix controls measure themselves with one.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const today = '2026-12-01';

const row = (n: number, extra: Partial<TableRow> = {}): TableRow => ({
  site: 'baekjoon',
  problemKey: String(1000 + n),
  title: `Problem ${n}`,
  url: null,
  level: 1,
  order: n,
  stage: 'Stage 1',
  topic: 'Math',
  problemId: null,
  attemptCount: 0,
  status: null,
  solvedOn: null,
  ...extra,
});

function server(problems: TableRow[]) {
  return fakeApi(({ path, method }: Sent): Answer | undefined => {
    if (path === '/api/coding/table') return { body: { problems } };
    if (path === '/api/coding/goals') return { body: { lists: [] } };
    if (path.startsWith('/api/coding/goals/today')) return { body: { date: today, lists: [] } };
    if (method === 'POST') return { status: 201, body: { attempt: {} } };
    return undefined;
  });
}

describe('problem tables by difficulty', () => {
  test('a level belongs to one tier table', () => {
    expect([null, 0, 1, 5, 6, 10, 11, 16, 21, 26, 30, 31].map(tierGroupOf)).toEqual([
      'Unrated',
      'Unrated',
      'Bronze',
      'Bronze',
      'Silver',
      'Silver',
      'Gold',
      'Platinum',
      'Diamond',
      'Ruby',
      'Ruby',
      'Unrated',
    ]);
  });

  test('problems land in the right tier table in curriculum order, with the exact tier', async () => {
    server([
      row(1, { level: 1 }),
      row(2, { level: 8 }),
      row(3, { level: 5 }),
      row(4, { level: null }),
      row(5, { level: 12 }),
    ]);
    render(<CodingProblems today={today} />);
    await screen.findByRole('table', { name: 'Bronze problems' });
    const tables = screen.getAllByRole('table').map((table) => table.getAttribute('aria-label'));
    expect(tables).toEqual([
      'Bronze problems',
      'Silver problems',
      'Gold problems',
      'Unrated problems',
    ]);
    const bronze = within(screen.getByRole('table', { name: 'Bronze problems' }));
    const titles = bronze.getAllByRole('rowheader').map((cell) => cell.textContent);
    expect(titles).toEqual(['Problem 1', 'Problem 3']);
    expect(bronze.getByText('Bronze V')).toBeTruthy();
    expect(bronze.getByText('Bronze I')).toBeTruthy();
    expect(
      within(screen.getByRole('table', { name: 'Silver problems' })).getByText('Silver III'),
    ).toBeTruthy();
    expect(
      within(screen.getByRole('table', { name: 'Unrated problems' })).getByText('Unrated'),
    ).toBeTruthy();
  });

  test('a row links to the problem in a new tab and shows the solve date', async () => {
    server([
      row(1, {
        url: 'https://www.acmicpc.net/problem/1001',
        problemId: 7,
        status: 'solved',
        solvedOn: '2026-11-30',
        attemptCount: 2,
      }),
    ]);
    render(<CodingProblems today={today} />);
    const link = await screen.findByRole('link', { name: 'Open Baekjoon 1001 Problem 1' });
    expect(link.getAttribute('href')).toBe('https://www.acmicpc.net/problem/1001');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(screen.getByText('2026-11-30')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Solved alone: Problem 1' }).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  test('O, △ and X save an attempt dated today on a problem that is in the log', async () => {
    const api = server([row(1, { problemId: 7, status: 'failed', attemptCount: 1 })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Solved alone: Problem 1' }));
    await waitFor(() => expect(api.sent.length).toBe(1));
    expect(api.sent[0]).toMatchObject({
      method: 'POST',
      path: '/api/coding/problems/7/attempts',
      body: { date: today, result: 'solved' },
    });
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Problem 1: Solved'));
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Solved after reading a solution, solve again: Problem 1',
      }),
    );
    await waitFor(() => expect(api.sent.length).toBe(2));
    expect(api.sent[1]?.body).toEqual({ date: today, result: 'partial' });
  });

  test('a problem that is not in the log yet is added with its first attempt', async () => {
    const api = server([row(1, { level: 7 })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Not solved: Problem 1' }));
    await waitFor(() => expect(api.sent.length).toBe(1));
    expect(api.sent[0]).toMatchObject({
      method: 'POST',
      path: '/api/coding/problems',
      body: {
        site: 'baekjoon',
        problemKey: '1001',
        title: 'Problem 1',
        level: 7,
        attempt: { date: today, result: 'failed' },
      },
    });
  });

  test('the status that is already set is not saved again', async () => {
    const api = server([row(1, { problemId: 7, status: 'solved', attemptCount: 1 })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Solved alone: Problem 1' }));
    expect(api.sent).toEqual([]);
  });

  test('filters by stage, topic and status, and searches by number or title', async () => {
    server([
      row(1, { stage: 'Stage 1', topic: 'Math', status: 'solved', problemId: 1 }),
      row(2, { stage: 'Stage 1', topic: 'Loops', status: 'partial', problemId: 2 }),
      row(3, { stage: 'Stage 2', topic: 'Math', status: 'failed', problemId: 3 }),
      row(4, { stage: 'Stage 2', topic: 'Sorting' }),
    ]);
    render(<CodingProblems today={today} />);
    await screen.findByRole('table', { name: 'Bronze problems' });
    const shown = () =>
      within(screen.getByRole('table', { name: 'Bronze problems' }))
        .getAllByRole('rowheader')
        .map((cell) => cell.textContent);
    expect(shown()).toHaveLength(4);

    fireEvent.change(screen.getByLabelText('Stage'), { target: { value: 'Stage 2' } });
    expect(shown()).toEqual(['Problem 3', 'Problem 4']);
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'Math' } });
    expect(shown()).toEqual(['Problem 3']);
    fireEvent.change(screen.getByLabelText('Stage'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'none' } });
    expect(shown()).toEqual(['Problem 4']);
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'partial' } });
    expect(shown()).toEqual(['Problem 2']);
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: '1003' } });
    expect(shown()).toEqual(['Problem 3']);
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'problem 1' } });
    expect(shown()).toEqual(['Problem 1']);
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'nothing' } });
    expect(await screen.findByText('No problem matches')).toBeTruthy();
  });

  test('an open row of a problem not in the log says there are no attempts yet', async () => {
    server([row(1)]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 attempts' }));
    expect(await screen.findByText(/No attempts yet/)).toBeTruthy();
  });

  test('500 problems are shown in their tables', async () => {
    const levels = [3, 8, 13, 18, 23];
    const problems = Array.from({ length: 500 }, (_, i) =>
      row(i + 1, { level: levels[i % levels.length] }),
    );
    server(problems);
    render(<CodingProblems today={today} />);
    await screen.findByRole('table', { name: 'Bronze problems' });
    for (const [name, count] of [
      ['Bronze', 100],
      ['Silver', 100],
      ['Gold', 100],
      ['Platinum', 100],
      ['Diamond', 100],
    ] as const) {
      const table = screen.getByRole('table', { name: `${name} problems` });
      expect(within(table).getAllByRole('rowheader')).toHaveLength(count);
    }
    // In curriculum order inside a table: 1, 6, 11 ...
    const bronze = within(screen.getByRole('table', { name: 'Bronze problems' }));
    expect(
      bronze
        .getAllByRole('rowheader')
        .slice(0, 3)
        .map((cell) => cell.textContent),
    ).toEqual(['Problem 1', 'Problem 6', 'Problem 11']);
  });
});

const answer = [
  '## Approach',
  '',
  '1. Read `n`',
  '2. Sum the digits',
  '',
  '```python',
  'def solve(n):',
  '\tif n < 10:',
  '\t\treturn n',
  '',
  '    return sum(map(int, str(n)))',
  '```',
].join('\n');

describe('problem memo', () => {
  function memoServer(memo: string, problems: TableRow[]) {
    return fakeApi(({ path, method }: Sent): Answer | undefined => {
      if (path === '/api/coding/table') return { body: { problems } };
      if (path === '/api/coding/goals') return { body: { lists: [] } };
      if (path.startsWith('/api/coding/goals/today')) return { body: { date: today, lists: [] } };
      if (path === '/api/coding/problems/7' && method === 'GET')
        return { body: { problem: { id: 7, memo }, attempts: [] } };
      if (path === '/api/coding/problems/7/memo' && method === 'PUT')
        return { body: { problem: { id: 7, memo: 'saved' } } };
      if (method === 'POST') return { status: 201, body: { problem: {}, attempts: [] } };
      return undefined;
    });
  }

  test('a memo shows its heading, list and code block the way a study log memo does', async () => {
    memoServer(answer, [row(1, { problemId: 7, attemptCount: 1, status: 'solved' })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 attempts' }));
    const memo = await screen.findByLabelText('Memo for Problem 1');
    expect(within(memo).getByRole('heading', { name: 'Approach' })).toBeTruthy();
    expect(within(memo).getAllByRole('listitem')).toHaveLength(2);
    const code = memo.querySelector('pre code');
    expect(code?.textContent).toContain('\tif n < 10:');
    expect(code?.textContent).toContain('    return sum(map(int, str(n)))');
  });

  test('editing keeps the pasted text as it is and saves it whole', async () => {
    const api = memoServer('', [row(1, { problemId: 7, attemptCount: 1, status: 'solved' })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 attempts' }));
    expect(await screen.findByText('No memo yet')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Problem 1 edit memo' }));
    const box = screen.getByLabelText<HTMLTextAreaElement>('Memo (Markdown)');
    expect(box.maxLength).toBe(50000);
    fireEvent.change(box, { target: { value: answer } });
    expect(box.value).toBe(answer);
    fireEvent.click(screen.getByRole('button', { name: 'Save memo' }));
    await waitFor(() => expect(api.sent.length).toBe(1));
    expect(api.sent[0]).toMatchObject({
      method: 'PUT',
      path: '/api/coding/problems/7/memo',
      body: { memo: answer },
    });
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Memo saved'));
  });

  test('cancel leaves the memo as it was', async () => {
    const api = memoServer('old', [row(1, { problemId: 7, attemptCount: 1 })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 attempts' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 edit memo' }));
    fireEvent.change(screen.getByLabelText('Memo (Markdown)'), { target: { value: 'new' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByText('old')).toBeTruthy();
    expect(api.sent).toEqual([]);
  });

  test('a memo on a problem that is not in the log yet adds the problem with it', async () => {
    const api = memoServer('', [row(1, { level: 7 })]);
    render(<CodingProblems today={today} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 attempts' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Problem 1 edit memo' }));
    fireEvent.change(screen.getByLabelText('Memo (Markdown)'), { target: { value: answer } });
    fireEvent.click(screen.getByRole('button', { name: 'Save memo' }));
    await waitFor(() => expect(api.sent.length).toBe(1));
    expect(api.sent[0]).toMatchObject({
      method: 'POST',
      path: '/api/coding/problems',
      body: { site: 'baekjoon', problemKey: '1001', title: 'Problem 1', level: 7, memo: answer },
    });
  });
});
