import type { QueryClient } from '@tanstack/react-query';
import { vi } from 'vitest';

import { dueReviewsKey } from '../review-keys';

// Counts how often a screen asked the due-review badge to count again (it invalidates `dueReviewsKey`).
export function dueReviewRefreshes(client: QueryClient) {
  const spy = vi.spyOn(client, 'invalidateQueries');
  return () =>
    spy.mock.calls.filter(
      ([filters]) => JSON.stringify(filters?.queryKey) === JSON.stringify(dueReviewsKey),
    ).length;
}
