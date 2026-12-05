// Local fallback for the completion-stamp pattern. Replace with the design-system version when sirloinbh/design-system#123 ships.
import { useEffect, useState } from 'react';

import { cn } from '../lib/utils';
import { usePrefersReducedMotion } from './reduced-motion';

// A check mark that stamps in with a short scale-up. With reduced motion it appears at once, with no animation.
export function CompletionStamp({ label }: { label: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const settled = reducedMotion || shown;
  return (
    <span
      role="img"
      aria-label={label}
      data-slot="completion-stamp"
      data-animated={String(!reducedMotion)}
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-full border-2 border-primary text-xl text-primary',
        !reducedMotion && 'transition-transform duration-300',
        settled ? 'scale-100' : 'scale-50',
      )}
    >
      ✓
    </span>
  );
}
