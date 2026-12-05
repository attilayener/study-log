import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { useApiQuery } from './lib/query';
import { dueReviewsKey } from './review-keys';

// The number of reviews due today, for the top bar link and the Reviews tab (#44, #587). It counts again on each page change, after a change
// the pages make (they invalidate `dueReviewsKey`), when the service date changes (`day`), and on returning to the tab, which may have been left overnight.
// A failed count keeps the last one: the page itself reports server problems.
export function useDueReviewCount(day?: string) {
  const [returned, setReturned] = useState(0);
  const { pathname } = useLocation();

  useEffect(() => {
    const onFocus = () => setReturned((times) => times + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  // Each trigger is its own key, so it counts again, and a slower, older answer never replaces a newer one.
  const query = useApiQuery<{ count: number }>(
    [...dueReviewsKey, day, pathname, returned],
    '/api/reviews/today/count',
  );
  // A failed or pending count keeps the last one shown.
  const last = useRef(0);
  if (query.data) last.current = query.data.count;
  return last.current;
}
