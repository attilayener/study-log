// Local fallback for the safe-area pattern. Replace with the design-system version when sirloinbh/design-system#117 ships.
import { cn } from '../lib/utils';

// Padding that keeps content clear of the phone's home indicator (viewport-fit=cover is set in index.html).
export const safeAreaBottomClass = 'pb-[env(safe-area-inset-bottom)]';

// Empty space as tall as a fixed bottom bar plus the bottom inset, so the page end is never covered.
export function SafeAreaSpacer({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('h-[calc(3.5rem+env(safe-area-inset-bottom))]', className)} />
  );
}
