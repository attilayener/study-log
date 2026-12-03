import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useBusy } from './busy';
import { type ImportResult, type SolvedProblem } from './coding';
import { CodingGoalDay } from './coding-goal-day';
import { CodingGoals } from './coding-goals';
import { CodingProblemForm } from './coding-problem-form';
import { CodingProblemTable } from './coding-problem-table';
import { Button } from './components/ui/button';
import { useCreateKey } from './create-key';
import { type RequestError, requestJson } from './lib/api';
import { apiKey, useApiMutation } from './lib/query';
import { ButtonSpinner } from './loading';
import { useRefreshDueReviews } from './review-keys';

type Notice = { kind: 'status' | 'alert'; text: string } | undefined;

// The coding problem log (#368): the problems as tables by difficulty with the status set from the
// row (#555), add a problem with its first attempt, and the imports.
export function CodingProblems({ today }: { today: string }) {
  const client = useQueryClient();
  // A study log made from an attempt can make a review due.
  const refreshDue = useRefreshDueReviews();
  const [notice, setNotice] = useState<Notice>(undefined);
  const { busy, action, nameNext, begin, end } = useBusy();

  const send = useApiMutation<
    unknown,
    { path: string; method: string; body?: object; headers?: Record<string, string> }
  >((request) => request);
  const createKey = useCreateKey();

  // One change at a time, then the lists are read again while still busy. Resolves to whether it worked.
  const change = async (
    name: string,
    request: { path: string; method: string; body?: object; headers?: Record<string, string> },
    done: string,
  ) => {
    nameNext(name);
    if (!begin()) return false;
    setNotice(undefined);
    try {
      await send.mutateAsync(request);
      createKey.settle();
      setNotice({ kind: 'status', text: done });
      return true;
    } catch (failure) {
      createKey.settle(failure);
      setNotice({ kind: 'alert', text: (failure as RequestError).message });
      return false;
    } finally {
      await client.invalidateQueries({ queryKey: apiKey('/api/coding') });
      refreshDue();
      end();
    }
  };

  const addProblem = (body: object) =>
    change(
      'add-problem',
      {
        path: '/api/coding/problems',
        method: 'POST',
        body,
        headers: createKey.headerFor(JSON.stringify(body)),
      },
      'Problem added',
    );

  // Reads from solved.ac without changing anything saved, so it only needs the one-at-a-time guard.
  const lookup = async (number: string): Promise<SolvedProblem | undefined> => {
    nameNext('lookup');
    if (!begin()) return undefined;
    setNotice(undefined);
    try {
      const data = await requestJson<{ problem: SolvedProblem }>(
        `/api/coding/solvedac/problems/${encodeURIComponent(number)}`,
      );
      setNotice({ kind: 'status', text: `Filled in from solved.ac: ${data.problem.title}` });
      return data.problem;
    } catch (failure) {
      setNotice({ kind: 'alert', text: (failure as RequestError).message });
      return undefined;
    } finally {
      end();
    }
  };

  // The two imports differ only in the route and the wording.
  const importFrom = async (name: string, route: string, source: string) => {
    nameNext(name);
    if (!begin()) return;
    setNotice(undefined);
    try {
      const result = await requestJson<ImportResult>(route, { method: 'POST' });
      setNotice({
        kind: 'status',
        text: `Imported from ${source}: ${result.added} added, ${result.skipped} already recorded`,
      });
    } catch (failure) {
      setNotice({ kind: 'alert', text: (failure as RequestError).message });
    } finally {
      await client.invalidateQueries({ queryKey: apiKey('/api/coding') });
      end();
    }
  };
  const importSolved = () => importFrom('import', '/api/coding/solvedac/import', 'solved.ac');
  const importLeetCode = () =>
    importFrom('import-leetcode', '/api/coding/leetcode/import', 'LeetCode');

  return (
    <div className="coding">
      {/* Always mounted so screen readers announce each new message. */}
      <p role="status" className="status">
        {notice?.kind === 'status' ? notice.text : ''}
      </p>
      {notice?.kind === 'alert' && (
        <p role="alert" className="error">
          {notice.text}
        </p>
      )}
      <CodingGoalDay date={today} />
      <CodingGoals notify={setNotice} />
      <section className="card" aria-label="Add a problem">
        <h2>Add a problem</h2>
        <CodingProblemForm
          today={today}
          busy={busy}
          action={action}
          spinning={action === 'add-problem'}
          onSubmit={addProblem}
          onLookup={lookup}
        />
      </section>

      <section className="card" aria-label="Import">
        <h2>Import from solved.ac and LeetCode</h2>
        <p className="status">
          Adds the Baekjoon problems your solved.ac account has solved, or your recent accepted
          LeetCode submissions. Problems already recorded are skipped, so you can run either again.
        </p>
        <div className="actions">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void importSolved()}
          >
            <ButtonSpinner when={action === 'import'} />
            Import solved problems
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void importLeetCode()}
          >
            <ButtonSpinner when={action === 'import-leetcode'} />
            Import recent LeetCode submissions
          </Button>
        </div>
      </section>

      <CodingProblemTable today={today} busy={busy} action={action} change={change} />
    </div>
  );
}
