import { renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';

import { useCreateKey } from './create-key';
import { RequestError } from './lib/api';

test('a send without an answer is retried with the same key', () => {
  const { result } = renderHook(() => useCreateKey());
  const first = result.current.headerFor('POST /a {x}');
  result.current.settle(new RequestError('offline', undefined, 'network'));
  expect(result.current.headerFor('POST /a {x}')).toEqual(first);
});

test('an answer, success or refusal, ends the action', () => {
  const { result } = renderHook(() => useCreateKey());
  const first = result.current.headerFor('POST /a {x}');
  result.current.settle();
  const second = result.current.headerFor('POST /a {x}');
  expect(second).not.toEqual(first);
  result.current.settle(new RequestError('bad', 400));
  expect(result.current.headerFor('POST /a {x}')).not.toEqual(second);
});
