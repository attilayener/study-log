// Local fallback for the bullet-chart pattern. Replace with the design-system version when sirloinbh/design-system#122 ships.
import { useId } from 'react';

// A value against a target on a 0-100 scale: the bar is the value, the tick is the target. A meter for assistive tech.
export function BulletChart({
  label,
  value,
  target,
  valueText,
}: {
  label: string;
  value: number;
  target: number;
  valueText?: string;
}) {
  const id = useId();
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  const text = valueText ?? `${value}%, target ${target}%`;
  return (
    <div data-slot="bullet-chart" className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-body-sm">
        <span id={id}>{label}</span>
        <span className="text-muted-foreground tabular-nums">{text}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamp(value)}
        aria-valuetext={text}
        className="relative h-3 rounded-sm bg-muted"
      >
        <div className="h-full rounded-sm bg-primary" style={{ width: `${clamp(value)}%` }} />
        <div
          data-testid="bullet-target"
          className="absolute inset-y-[-2px] w-0.5 bg-foreground"
          style={{ left: `${clamp(target)}%` }}
        />
      </div>
    </div>
  );
}
