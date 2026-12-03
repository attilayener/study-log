import { useState } from 'react';

import { type Attempt, attemptBody, draftOf, emptyAttempt, resultLabels } from './coding';
import { AttemptFields } from './coding-attempt-fields';
import { BusyButton } from './components/busy-button/busy-button';
import { LoadingRegion } from './components/load-state/load-state';
import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import { apiKey, useApiQuery } from './lib/query';

// What the screen lets the detail do: run one change at a time and show its message.
export type Change = (
  name: string,
  request: { path: string; method: string; body?: object },
  done: string,
) => Promise<boolean>;

// The attempts of one problem, with an add form, an editor and delete for each.
export function CodingProblemDetail({
  problem,
  today,
  busy,
  action,
  change,
}: {
  problem: { id: number; title: string };
  today: string;
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  const detail = useApiQuery<{ attempts: Attempt[] }>(
    apiKey('/api/coding', 'problem', problem.id),
    `/api/coding/problems/${problem.id}`,
    { staleTime: 0 },
  );
  const [adding, setAdding] = useState(() => emptyAttempt(today));
  const [editing, setEditing] = useState<{ id: number; draft: ReturnType<typeof draftOf> }>();

  const add = async (event: { preventDefault(): void }) => {
    event.preventDefault();
    const saved = await change(
      'add-attempt',
      {
        path: `/api/coding/problems/${problem.id}/attempts`,
        method: 'POST',
        body: attemptBody(adding),
      },
      'Attempt added',
    );
    if (saved) setAdding(emptyAttempt(today));
  };

  const save = async (event: { preventDefault(): void }) => {
    event.preventDefault();
    if (!editing) return;
    const saved = await change(
      'save-attempt',
      {
        path: `/api/coding/attempts/${editing.id}`,
        method: 'PUT',
        body: attemptBody(editing.draft),
      },
      'Attempt updated',
    );
    if (saved) setEditing(undefined);
  };

  return (
    <div className="coding-detail" aria-label={`Attempts for ${problem.title}`}>
      {detail.error ? (
        <p role="alert" className="error">
          Could not load the attempts: {detail.error.message}
        </p>
      ) : detail.data === undefined ? (
        <LoadingRegion label="Loading the attempts" />
      ) : (
        <ul className="log-list">
          {detail.data.attempts.map((attempt) =>
            editing?.id === attempt.id ? (
              <li key={attempt.id} className="editing">
                <form className="log-form coding-form" onSubmit={(event) => void save(event)}>
                  <AttemptFields
                    draft={editing.draft}
                    busy={busy}
                    onChange={(patch) =>
                      setEditing(
                        (current) =>
                          current && { ...current, draft: { ...current.draft, ...patch } },
                      )
                    }
                  />
                  <div className="actions wide">
                    <BusyButton busy={action === 'save-attempt'} type="submit" disabled={busy}>
                      Save attempt
                    </BusyButton>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={() => setEditing(undefined)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </li>
            ) : (
              <li key={attempt.id}>
                <div className="log-head">
                  <span className="log-date">{attempt.date}</span>
                  <span>{resultLabels[attempt.result]}</span>
                  {attempt.language && <span>{attempt.language}</span>}
                </div>
                {attempt.notes && <p className="log-memo">{attempt.notes}</p>}
                <div className="log-actions">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    aria-label={`${attempt.date} attempt edit`}
                    onClick={() => setEditing({ id: attempt.id, draft: draftOf(attempt) })}
                  >
                    Edit
                  </Button>
                  <ConfirmDialog
                    title="Delete this attempt?"
                    description="The study log made from it, if any, stays."
                    onConfirm={() =>
                      change(
                        'delete-attempt',
                        { path: `/api/coding/attempts/${attempt.id}`, method: 'DELETE' },
                        'Attempt deleted',
                      )
                    }
                    trigger={
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy}
                        aria-label={`${attempt.date} attempt delete`}
                      >
                        Delete
                      </Button>
                    }
                  />
                </div>
              </li>
            ),
          )}
        </ul>
      )}
      <form
        className="log-form coding-form"
        onSubmit={(event) => void add(event)}
        aria-label="Add an attempt"
      >
        <AttemptFields
          draft={adding}
          busy={busy}
          onChange={(patch) => setAdding((current) => ({ ...current, ...patch }))}
        />
        <div className="actions wide">
          <BusyButton busy={action === 'add-attempt'} type="submit" disabled={busy}>
            Add attempt
          </BusyButton>
        </div>
      </form>
    </div>
  );
}
