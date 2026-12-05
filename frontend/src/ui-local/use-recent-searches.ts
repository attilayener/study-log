// Local fallback for the recent-searches pattern. Replace with the design-system version when sirloinbh/design-system#126 ships.
import { useCallback, useState } from 'react';

const limit = 5;

function read(key: string): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string').slice(0, limit)
      : [];
  } catch {
    return [];
  }
}

// The last five distinct searches, newest first, kept in this browser only. Storage that is blocked or full
// leaves the list working for the visit.
export function useRecentSearches(key: string) {
  const [items, setItems] = useState(() => read(key));
  const add = useCallback(
    (term: string) => {
      const text = term.trim();
      if (!text) return;
      setItems((current) => {
        const next = [text, ...current.filter((item) => item !== text)].slice(0, limit);
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Not saved; the list stays for this visit.
        }
        return next;
      });
    },
    [key],
  );
  const clear = useCallback(() => {
    setItems([]);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Nothing to remove.
    }
  }, [key]);
  return { items, add, clear };
}
