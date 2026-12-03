import { useState } from 'react';

import { type Attempt, codingLimits, resultLabels } from './coding';
import type { Change } from './coding-problem-detail';
import { BusyButton } from './components/busy-button/busy-button';
import { Button } from './components/ui/button';
import { apiKey, useApiQuery } from './lib/query';

// The answer code of each attempt (#557). The latest attempt's code is edited from the problem's
// row; the code of earlier attempts is listed under it, so each solve keeps its own code.
export function CodingProblemCode({
  problem,
  busy,
  action,
  change,
}: {
  problem: { id: number; title: string };
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  // The attempts panel reads the same address, so one request serves both.
  const detail = useApiQuery<{ attempts: Attempt[] }>(
    apiKey('/api/coding', 'problem', problem.id),
    `/api/coding/problems/${problem.id}`,
    { staleTime: 0 },
  );
  const attempts = detail.data?.attempts;
  if (!attempts) return null;
  const [latest, ...earlier] = attempts;
  const withCode = earlier.filter((attempt) => attempt.code !== '');
  return (
    <section className="coding-code-panel" aria-label={`Answer code for ${problem.title}`}>
      <h4>Answer code</h4>
      {latest === undefined ? (
        <p className="status">Set a status first: the code belongs to an attempt.</p>
      ) : (
        <LatestCode
          key={`${latest.id}-${latest.code}`}
          attempt={latest}
          title={problem.title}
          busy={busy}
          action={action}
          change={change}
        />
      )}
      {withCode.length > 0 && (
        <>
          <h5>Earlier attempts</h5>
          <ul className="coding-earlier-code">
            {withCode.map((attempt) => (
              <li key={attempt.id}>
                <p className="log-head">
                  <span className="log-date">{attempt.date}</span>
                  <span>{resultLabels[attempt.result]}</span>
                  {attempt.language && <span>{attempt.language}</span>}
                </p>
                <CodeBlock code={attempt.code} label={`${attempt.date} attempt`} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function LatestCode({
  attempt,
  title,
  busy,
  action,
  change,
}: {
  attempt: Attempt;
  title: string;
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  // undefined while reading, the text while editing.
  const [draft, setDraft] = useState<string>();
  const tooLong = draft !== undefined && draft.length > codingLimits.code;

  const save = async (event: { preventDefault(): void }) => {
    event.preventDefault();
    if (draft === undefined || tooLong) return;
    const done = await change(
      'save-code',
      {
        path: `/api/coding/attempts/${attempt.id}`,
        method: 'PUT',
        body: {
          date: attempt.date,
          result: attempt.result,
          language: attempt.language,
          notes: attempt.notes,
          code: draft,
        },
      },
      'Code saved',
    );
    if (done) setDraft(undefined);
  };

  const head = (
    <p className="log-head">
      <span className="log-date">Latest attempt {attempt.date}</span>
      {attempt.language && <span>{attempt.language}</span>}
    </p>
  );
  if (draft === undefined)
    return (
      <div>
        {head}
        {attempt.code ? (
          <CodeBlock code={attempt.code} label="latest attempt" />
        ) : (
          <p className="status">No code yet</p>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          aria-label={`${title} edit code`}
          onClick={() => setDraft(attempt.code)}
        >
          {attempt.code ? 'Edit code' : 'Add code'}
        </Button>
      </div>
    );
  return (
    <form aria-label={`Edit code for ${title}`} onSubmit={(event) => void save(event)}>
      {head}
      <label>
        Code
        <textarea
          rows={14}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="coding-code-input font-mono"
          disabled={busy}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      {tooLong && (
        <p role="alert" className="error">
          The code must be at most {codingLimits.code} characters (now {draft.length})
        </p>
      )}
      <div className="actions">
        <BusyButton busy={action === 'save-code'} type="submit" disabled={busy || tooLong}>
          Save code
        </BusyButton>
        <Button type="button" variant="outline" disabled={busy} onClick={() => setDraft(undefined)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// The code in a monospace block that keeps its tabs and spaces, with a button that copies it.
function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState<'copied' | 'failed'>();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('copied');
    } catch {
      setCopied('failed');
    }
  };
  return (
    <div className="coding-code">
      <pre>
        <code>{code}</code>
      </pre>
      <div className="actions">
        <Button
          type="button"
          variant="outline"
          aria-label={`Copy the code of the ${label}`}
          onClick={() => void copy()}
        >
          Copy code
        </Button>
        <span role="status" className="status">
          {copied === 'copied'
            ? 'Code copied'
            : copied === 'failed'
              ? 'Could not copy the code'
              : ''}
        </span>
      </div>
    </div>
  );
}
