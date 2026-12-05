// Local fallback for the search-filters pattern. Replace with the design-system version when sirloinbh/design-system#126 ships.
import { useCallback, useSyncExternalStore } from 'react';

// One filter or sort kept in the address (`?status=solved`), so a reload, the back button and a shared link find
// the same view. It reads and writes `window.location` itself (replaceState), so it works without a router and keeps
// other parameters. The default value leaves the address clean.
const changed = 'ui-local:query';

export function useQueryParam(key: string, fallback = '') {
  const subscribe = useCallback((notify: () => void) => {
    window.addEventListener('popstate', notify);
    window.addEventListener(changed, notify);
    return () => {
      window.removeEventListener('popstate', notify);
      window.removeEventListener(changed, notify);
    };
  }, []);
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(key) ?? fallback,
    () => fallback,
  );
  const setValue = useCallback(
    (next: string) => setQueryParams({ [key]: next === fallback ? '' : next }),
    [key, fallback],
  );
  return [value, setValue] as const;
}

/** Sets several parameters in one history entry; an empty value removes the parameter. */
export function setQueryParams(values: Record<string, string>) {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(values)) {
    if (value === '') url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  window.history.replaceState(window.history.state, '', url);
  window.dispatchEvent(new Event(changed));
}
