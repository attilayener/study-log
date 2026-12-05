// Local fallback for the sparkline pattern. Replace with the design-system version when sirloinbh/design-system#122 ships.
import { cn } from '../lib/utils';

// A tiny line of recent values, drawn as SVG and hidden from screen readers (the number beside it carries the meaning).
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const x = (i: number) => (i / (values.length - 1)) * 100;
  const y = (value: number) => 100 - (Math.max(0, value) / max) * 100;
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ');
  return (
    <svg
      data-slot="sparkline"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={cn('h-8 w-full overflow-visible', className)}
    >
      <path
        d={path}
        fill="none"
        className="stroke-primary"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
