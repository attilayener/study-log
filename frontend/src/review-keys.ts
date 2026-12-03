import { useQueryClient } from '@tanstack/react-query';

import { apiKey } from './lib/query';

// The query key of the due-review count the top bar badge shows. Screens that can change which
// reviews are due invalidate it, so the badge counts again without a page change (#579).
export const dueReviewsKey = apiKey('/api/reviews/today/count');

export function useRefreshDueReviews() {
  const client = useQueryClient();
  // A count already on its way may have started before the change, so it is cancelled first
  // (as useApiMutation does) and the badge never shows an older answer after a newer one.
  return () =>
    void client
      .cancelQueries({ queryKey: dueReviewsKey })
      .then(() => client.invalidateQueries({ queryKey: dueReviewsKey }));
}
