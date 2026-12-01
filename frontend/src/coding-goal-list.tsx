import { type GoalProgress } from './coding';

// The solved share of a list as a bar, for people and for screen readers.
export function ProgressBar({ label, progress }: { label: string; progress: GoalProgress }) {
  const percent = progress.total === 0 ? 0 : Math.round((progress.solved / progress.total) * 100);
  return (
    <div className="goal-progress">
      <div
        className="goal-bar"
        role="progressbar"
        aria-label={`${label} progress`}
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.solved}
        aria-valuetext={`${progress.solved} of ${progress.total} solved`}
      >
        <div style={{ width: `${percent}%` }} />
      </div>
      <p className="status">
        {progress.solved} of {progress.total} solved ({percent}%)
        {progress.late > 0 && `, ${progress.late} late`}
        {progress.weekPlanned > 0 &&
          `, this week ${progress.weekSolved} of ${progress.weekPlanned} due`}
      </p>
    </div>
  );
}
