// Local fallback for the bottom-sheet pattern (phone width test). Replace with the design-system version when sirloinbh/design-system#118 ships.
import { useSyncExternalStore } from 'react';

// True below the md breakpoint (768px). Without matchMedia (tests, old browsers) it is false: the desktop layout.
const query = '(max-width: 767px)';

const subscribe = (notify: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => {};
  const list = window.matchMedia(query);
  list.addEventListener('change', notify);
  return () => list.removeEventListener('change', notify);
};

export function usePhone(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false,
  );
}
