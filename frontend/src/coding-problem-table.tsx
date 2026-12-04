import { type ReactNode, useMemo, useState } from 'react';

import {
  type Result,
  resultLabels,
  siteLabels,
  statusMarks,
  type TableRow,
  tierGroupOf,
  tierGroups,
  tierLabel,
  type TopicNote,
} from './coding';
import { CodingProblemCode } from './coding-problem-code';
import { type Change, CodingProblemDetail } from './coding-problem-detail';
import { CodingProblemMemo } from './coding-problem-memo';
import { CodingStageProgress } from './coding-stage-progress';
import { LoadingRegion } from './components/load-state/load-state';
import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import { EmptyState } from './components/ui/empty-state';
import { Input } from './components/ui/input';
import { NativeSelect } from './components/ui/native-select';
import { apiKey, useApiQuery } from './lib/query';

const rowKey = (row: Pick<TableRow, 'site' | 'problemKey'>) => `${row.site}:${row.problemKey}`;
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

// The problems as tables grouped by difficulty (#555): one table per tier group in curriculum
// order, the status set from the row (O, △, X), and the link to the problem. Opening a row shows
// its attempts.
export function CodingProblemTable({
  today,
  busy,
  action,
  change,
}: {
  today: string;
  busy: boolean;
  action: string | undefined;
  change: Change;
}) {
  const table = useApiQuery<{ problems: TableRow[]; notes?: TopicNote[] }>(
    apiKey('/api/coding', 'table'),
    '/api/coding/table',
    { staleTime: 0 },
  );
  const [stage, setStage] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<string>();

  const all = table.data?.problems;
  const stages = useMemo(() => unique((all ?? []).map((row) => row.stage)), [all]);
  const topics = useMemo(() => unique((all ?? []).map((row) => row.topic)), [all]);
  const query = search.trim().toLowerCase();
  const shown = useMemo(
    () =>
      (all ?? []).filter(
        (row) =>
          (!stage || row.stage === stage) &&
          (!topic || row.topic === topic) &&
          (!status || (status === 'none' ? row.status === null : row.status === status)) &&
          (!query ||
            row.problemKey.toLowerCase().includes(query) ||
            row.title.toLowerCase().includes(query)),
      ),
    [all, stage, topic, status, query],
  );
  const groups = tierGroups
    .map((group) => ({ group, rows: shown.filter((row) => tierGroupOf(row.level) === group) }))
    .filter(({ rows }) => rows.length > 0);

  // Saves an attempt dated today. A problem that is not in the log yet is added with it.
  const mark = (row: TableRow, result: Result) =>
    change(
      `mark-${rowKey(row)}`,
      row.problemId === null
        ? {
            path: '/api/coding/problems',
            method: 'POST',
            body: {
              site: row.site,
              problemKey: row.problemKey,
              title: row.title,
              ...(row.level === null ? {} : { level: row.level }),
              attempt: { date: today, result },
            },
          }
        : {
            path: `/api/coding/problems/${row.problemId}/attempts`,
            method: 'POST',
            body: { date: today, result },
          },
      `${row.title}: ${resultLabels[result]}`,
    );

  return (
    <section className="card" id="coding-problems" aria-label="Problems">
      <h2>Problems</h2>
      {all && <CodingStageProgress rows={all} notes={table.data?.notes ?? []} />}
      <div className="log-form coding-filters">
        <label>
          Stage
          <NativeSelect value={stage} onChange={(event) => setStage(event.target.value)}>
            <option value="">All stages</option>
            {stages.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label>
          Topic
          <NativeSelect value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">All topics</option>
            {topics.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label>
          Status
          <NativeSelect value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Any status</option>
            {statusMarks.map(({ mark, result, label }) => (
              <option key={result} value={result}>
                {mark} {label}
              </option>
            ))}
            <option value="none">Not tried</option>
          </NativeSelect>
        </label>
        <label>
          Search
          <Input
            maxLength={50}
            placeholder="Number or title"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      {table.error ? (
        <p role="alert" className="error">
          Could not load the problems: {table.error.message}
        </p>
      ) : all === undefined ? (
        <LoadingRegion label="Loading the problems" />
      ) : all.length === 0 ? (
        <EmptyState title="No problems yet" headingLevel="h3" />
      ) : groups.length === 0 ? (
        <EmptyState title="No problem matches" headingLevel="h3" />
      ) : (
        groups.map(({ group, rows }) => (
          <div key={group} className="coding-tier">
            <h3>
              {group} <span className="status">({rows.length})</span>
            </h3>
            <table className="coding-table" aria-label={`${group} problems`}>
              <thead>
                <tr>
                  <th scope="col">No.</th>
                  <th scope="col">Title</th>
                  <th scope="col">Tier</th>
                  <th scope="col">Status</th>
                  <th scope="col">Solved on</th>
                  <th scope="col">Link</th>
                  <th scope="col">Attempts</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const key = rowKey(row);
                  const expanded = open === key;
                  return (
                    <ProblemTableRow
                      key={key}
                      row={row}
                      busy={busy}
                      expanded={expanded}
                      onToggle={() => setOpen(expanded ? undefined : key)}
                      onMark={(result) => void mark(row, result)}
                    >
                      <CodingProblemMemo row={row} busy={busy} action={action} change={change} />
                      {row.problemId === null ? (
                        <p className="status">No attempts yet. Set a status to start the log.</p>
                      ) : (
                        <>
                          <CodingProblemCode
                            problem={{ id: row.problemId, title: row.title }}
                            busy={busy}
                            action={action}
                            change={change}
                          />
                          <CodingProblemDetail
                            problem={{ id: row.problemId, title: row.title }}
                            today={today}
                            busy={busy}
                            action={action}
                            change={change}
                          />
                          <ConfirmDialog
                            title="Delete this problem?"
                            description="Its attempts are deleted too. Study logs made from them stay."
                            onConfirm={async () => {
                              const deleted = await change(
                                'delete-problem',
                                { path: `/api/coding/problems/${row.problemId}`, method: 'DELETE' },
                                'Problem deleted',
                              );
                              if (deleted) setOpen(undefined);
                            }}
                            trigger={
                              <Button
                                type="button"
                                variant="outline"
                                disabled={busy}
                                aria-label={`${row.title} delete`}
                              >
                                Delete problem
                              </Button>
                            }
                          />
                        </>
                      )}
                    </ProblemTableRow>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))
      )}
    </section>
  );
}

function ProblemTableRow({
  row,
  busy,
  expanded,
  onToggle,
  onMark,
  children,
}: {
  row: TableRow;
  busy: boolean;
  expanded: boolean;
  onToggle: () => void;
  onMark: (result: Result) => void;
  children: ReactNode;
}) {
  const name = `${siteLabels[row.site]} ${row.problemKey} ${row.title}`;
  return (
    <>
      <tr>
        <td className="coding-no">{row.problemKey}</td>
        <th scope="row" className="coding-title">
          {row.title}
          {row.whenToSolve && (
            <span className="coding-when status">Solve it after: {row.whenToSolve}</span>
          )}
        </th>
        <td className="coding-tier-cell">{tierLabel(row.level) ?? 'Unrated'}</td>
        <td className="coding-status">
          <div role="group" aria-label={`Status of ${name}`} className="coding-marks">
            {statusMarks.map(({ mark, result, label }) => (
              <Button
                key={result}
                type="button"
                variant={row.status === result ? 'default' : 'outline'}
                aria-pressed={row.status === result}
                aria-label={`${label}: ${row.title}`}
                disabled={busy}
                onClick={() => row.status !== result && onMark(result)}
              >
                {mark}
              </Button>
            ))}
          </div>
        </td>
        <td className="coding-solved-on">{row.solvedOn ?? ''}</td>
        <td className="coding-link">
          {row.url && (
            <a href={row.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name}`}>
              Open
            </a>
          )}
        </td>
        <td className="coding-attempts">
          <Button
            type="button"
            variant="outline"
            aria-expanded={expanded}
            aria-label={`${row.title} attempts`}
            onClick={onToggle}
          >
            {row.attemptCount}
          </Button>
          {row.hasCode && <span className="coding-has-code">Code</span>}
        </td>
      </tr>
      {expanded && (
        <tr className="coding-open">
          <td colSpan={7}>{children}</td>
        </tr>
      )}
    </>
  );
}
