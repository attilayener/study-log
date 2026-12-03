import { useRef } from 'react';

import type { RequestError } from './lib/api';
import { createRetryKeys } from './lib/retry-keys';

/**
 * One `Idempotency-Key` per create action (#582). `headerFor(request)` gives the same header while the request stays
 * the same, so a send that got no answer and is sent again is not added twice. Call `settle` when the send ends: an
 * answer from the server (success or refusal) makes the next send a new action; a lost answer keeps the key.
 */
export function useCreateKey() {
  const keys = useRef(createRetryKeys()).current;
  return {
    headerFor: (request: string) => ({ 'Idempotency-Key': keys.keyFor(request) }),
    settle: (error?: unknown) => {
      const failure = error as RequestError | undefined;
      if (failure === undefined || failure.status !== undefined) keys.answered();
    },
  };
}
