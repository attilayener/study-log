import { expect, test, vi } from 'vitest';

import { clearDraft, readDraft, writeDraft } from './draft-storage';

test('a draft is written, read back and cleared', () => {
  expect(readDraft('a')).toBeUndefined();
  writeDraft('a', { memo: 'x' });
  expect(readDraft('a')).toEqual({ memo: 'x' });
  clearDraft('a');
  expect(readDraft('a')).toBeUndefined();
});

test('broken or blocked storage never throws', () => {
  window.localStorage.setItem('study-log:draft:bad', '{not json');
  expect(readDraft('bad')).toBeUndefined();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota');
  });
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  expect(() => writeDraft('a', 1)).not.toThrow();
  expect(readDraft('a')).toBeUndefined();
  expect(() => clearDraft('a')).not.toThrow();
});
