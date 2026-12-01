import { useMemo } from 'react';

import type { TableRow, TopicNote } from './coding';

type Count = { total: number; done: number; redo: number };
type Stage = Count & { topics: Map<string, Count> };

const add = (count: Count, row: TableRow) => {
  count.total += 1;
  if (row.status === 'solved') count.done += 1;
  if (row.status === 'partial') count.redo += 1;
};

// "3 done, 1 to solve again, 14 in all": the same marks as the status column (O solved, △ again).
const summary = (count: Count) =>
  `${count.done} done, ${count.redo} to solve again, ${count.total} in all`;

// The progress of each curriculum stage (#558) and, under it, each topic with what to learn first
// (from the stage summary sheet). Problems that belong to no stage are not counted.
export function CodingStageProgress({ rows, notes }: { rows: TableRow[]; notes: TopicNote[] }) {
  const stages = useMemo(() => {
    const found = new Map<string, Stage>();
    for (const row of rows) {
      if (!row.stage) continue;
      let stage = found.get(row.stage);
      if (!stage) {
        stage = { total: 0, done: 0, redo: 0, topics: new Map() };
        found.set(row.stage, stage);
      }
      add(stage, row);
      let topic = stage.topics.get(row.topic);
      if (!topic) {
        topic = { total: 0, done: 0, redo: 0 };
        stage.topics.set(row.topic, topic);
      }
      add(topic, row);
    }
    return found;
  }, [rows]);
  const learnFirst = useMemo(
    () => new Map(notes.map((note) => [`${note.stage}\n${note.topic}`, note.learnFirst])),
    [notes],
  );
  if (stages.size === 0) return null;
  return (
    <section className="coding-stages" aria-label="Stage progress">
      <h3>Stage progress</h3>
      {[...stages].map(([name, stage]) => {
        const percent = Math.round((stage.done / stage.total) * 100);
        return (
          <details key={name} className="coding-stage">
            <summary>
              <span className="coding-stage-name">{name}</span>
              <span
                className="goal-bar"
                role="progressbar"
                aria-label={`${name} progress`}
                aria-valuemin={0}
                aria-valuemax={stage.total}
                aria-valuenow={stage.done}
                aria-valuetext={summary(stage)}
              >
                <span style={{ width: `${percent}%` }} />
              </span>
              <span className="status">{summary(stage)}</span>
            </summary>
            <ul className="coding-stage-topics">
              {[...stage.topics].map(([topic, count]) => {
                const note = learnFirst.get(`${name}\n${topic}`);
                return (
                  <li key={topic}>
                    <p>
                      <strong>{topic || 'No topic'}</strong>{' '}
                      <span className="status">{summary(count)}</span>
                    </p>
                    {note && (
                      <p className="coding-learn-first">
                        <span className="status">Learn first:</span> {note}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </section>
  );
}
