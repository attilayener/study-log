import { renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { usePrefersReducedMotion } from './reduced-motion';

afterEach(() => vi.unstubAllGlobals());

const stubMedia = (matches: boolean) =>
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

test('is true when the system asks for reduced motion', () => {
  stubMedia(true);
  expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(true);
});

test('is false otherwise, and without matchMedia', () => {
  stubMedia(false);
  expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  vi.unstubAllGlobals();
  vi.stubGlobal('matchMedia', undefined);
  expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
});
