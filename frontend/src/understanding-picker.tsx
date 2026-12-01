import { Button } from './components/ui/button';
import { cn } from './lib/utils';
import { understandingLabels } from './study-logs-data';

const levels = [1, 2, 3, 4, 5] as const;

// Five steps filled up to `level` (#549). It is decoration: the level is also written as text, so
// the steps are hidden from screen readers.
export function UnderstandingBar({ level, className }: { level: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex gap-0.5', className)}>
      {levels.map((step) => (
        <span
          key={step}
          className={cn('h-2.5 w-4 rounded-sm', step <= level ? 'bg-primary' : 'bg-muted')}
        />
      ))}
    </span>
  );
}

// The five Understanding levels as one visible choice (#549), on native radio buttons so the arrow
// keys move between levels and a screen reader announces "4, radio button, 4 of 5". Clear returns
// to no answer.
export function UnderstandingPicker({
  value,
  onChange,
  disabled,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset role="radiogroup" disabled={disabled} className="wide grid gap-2">
      <legend className="mb-2 text-body-sm font-medium">Understanding</legend>
      <div className="grid gap-2">
        {levels.map((level) => (
          <label
            key={level}
            className="relative flex! min-h-11 cursor-pointer items-center gap-3! rounded-md border border-input bg-background px-3 font-normal transition-colors hover:bg-accent has-checked:border-primary has-checked:bg-accent has-checked:font-medium has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 has-disabled:cursor-not-allowed has-disabled:opacity-50"
          >
            <input
              type="radio"
              name="study-log-understanding"
              value={level}
              checked={value === level}
              disabled={disabled}
              onChange={() => onChange(level)}
              className="absolute inset-0 cursor-pointer appearance-none rounded-md outline-none disabled:cursor-not-allowed"
            />
            <UnderstandingBar level={level} />
            <span>{understandingLabels[level]}</span>
          </label>
        ))}
      </div>
      {value !== null && (
        <div>
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            Clear understanding
          </Button>
        </div>
      )}
    </fieldset>
  );
}
