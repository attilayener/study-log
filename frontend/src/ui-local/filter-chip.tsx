// Local fallback for the filter-chip pattern. Replace with the design-system version when sirloinbh/design-system#126 ships.
import type { ReactNode } from 'react';

import { cn } from '../lib/utils';

// A chip that switches one filter value on and off, with the number of rows it would show.
export function FilterChip({
  label,
  count,
  pressed,
  onToggle,
}: {
  label: ReactNode;
  count?: number;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        'inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-background px-3 text-body-sm font-medium outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:min-h-12',
        pressed && 'border-primary bg-primary text-primary-foreground hover:bg-primary',
      )}
    >
      {label}
      {count === undefined ? null : ' '}
      {count === undefined ? null : <span className="tabular-nums opacity-70">{count}</span>}
    </button>
  );
}

// A named row of chips. Clicking the chosen chip clears the filter.
export function FilterChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="coding-chip-group">
      <span className="text-body-sm font-medium" aria-hidden>
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
