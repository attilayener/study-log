// Local fallback for the reduced-motion pattern. Replace with the design-system version when sirloinbh/design-system#123 ships.
import { useEffect, useState } from 'react';

const query = '(prefers-reduced-motion: reduce)';

const reduced = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false;

// True while the person asks the system for less motion. Animations must not play then.
export function usePrefersReducedMotion() {
  const [value, setValue] = useState(reduced);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(query);
    const update = () => setValue(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  return value;
}
