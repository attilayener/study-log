import { useState } from 'react';

import type { TableRow } from './coding';
import type { Change } from './coding-problem-detail';
import { BusyButton } from './components/busy-button/busy-button';
import { LoadingRegion } from './components/load-state/load-state';
import { Button } from './components/ui/button';
import { apiKey, useApiQuery } from './lib/query';
import { Memo } from './memo';

export const codingMemoLimit = 50000;

// The memo of one problem (#556): Markdown, shown the way a study log memo is, so a pasted Claude
// answer keeps its headings, lists and code blocks. The text is saved exactly as typed or pasted.
// A problem that is not in the log yet is added together with its memo.
export function CodingProblemMemo({
  row,
  busy,
  action,
  change,
}: {
  row: Pick<TableRow, 'problemId' | 'site' | 'problemKey' | 'title' | 'level'>;
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  if (row.problemId === null)
    return <MemoEditor row={row} saved="" busy={busy} action={action} change={change} />;
  return (
    <SavedMemo row={row} problemId={row.problemId} busy={busy} action={action} change={change} />
  );
}

// Reads the memo with the problem. The attempts panel reads the same address, so one request serves both.
function SavedMemo({
  row,
  problemId,
  busy,
  action,
  change,
}: {
  row: Parameters<typeof CodingProblemMemo>[0]['row'];
  problemId: number;
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  const detail = useApiQuery<{ problem: { memo: string } }>(
    apiKey('/api/coding', 'problem', problemId),
    `/api/coding/problems/${problemId}`,
    { staleTime: 0 },
  );
  if (detail.error)
    return (
      <p role="alert" className="error">
        Could not load the memo: {detail.error.message}
      </p>
    );
  if (!detail.data) return <LoadingRegion label="Loading the memo" />;
  return (
    <MemoEditor
      row={row}
      saved={detail.data.problem.memo}
      busy={busy}
      action={action}
      change={change}
    />
  );
}

function MemoEditor({
  row,
  saved,
  busy,
  action,
  change,
}: {
  row: Parameters<typeof CodingProblemMemo>[0]['row'];
  saved: string;
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  // undefined while reading, the text while editing.
  const [draft, setDraft] = useState<string>();

  const save = async (event: { preventDefault(): void }) => {
    event.preventDefault();
    if (draft === undefined) return;
    const done = await change(
      'save-memo',
      row.problemId === null
        ? {
            path: '/api/coding/problems',
            method: 'POST',
            body: {
              site: row.site,
              problemKey: row.problemKey,
              title: row.title,
              ...(row.level === null ? {} : { level: row.level }),
              memo: draft,
            },
          }
        : {
            path: `/api/coding/problems/${row.problemId}/memo`,
            method: 'PUT',
            body: { memo: draft },
          },
      'Memo saved',
    );
    if (done) setDraft(undefined);
  };

  if (draft === undefined)
    return (
      <section className="coding-memo" aria-label={`Memo for ${row.title}`}>
        <h4>Memo</h4>
        {saved.trim() ? <Memo text={saved} /> : <p className="status">No memo yet</p>}
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          aria-label={`${row.title} edit memo`}
          onClick={() => setDraft(saved)}
        >
          {saved ? 'Edit memo' : 'Write a memo'}
        </Button>
      </section>
    );
  return (
    <form
      className="coding-memo"
      aria-label={`Edit memo for ${row.title}`}
      onSubmit={(event) => void save(event)}
    >
      <label>
        Memo (Markdown)
        <textarea
          rows={12}
          maxLength={codingMemoLimit}
          className="field-sizing-content min-h-48 font-mono"
          disabled={busy}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <div className="actions">
        <BusyButton busy={action === 'save-memo'} type="submit" disabled={busy}>
          Save memo
        </BusyButton>
        <Button type="button" variant="outline" disabled={busy} onClick={() => setDraft(undefined)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
