import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { PoolClient } from 'pg';

import { fingerprintOf, oncePerKey, requestKeyOf } from '../src/request-keys.js';
import { HttpError } from '../src/standard/http.js';

const request = (headers: Record<string, string>, path = '/items') =>
  ({
    method: 'POST',
    baseUrl: '/api',
    path,
    get: (name: string) => headers[name],
  }) as never;

test('the key is read from the Idempotency-Key header, lower-cased', () => {
  assert.equal(requestKeyOf(request({})), undefined);
  assert.equal(
    requestKeyOf(request({ 'Idempotency-Key': '3F2504E0-4F89-41D3-9A0C-0305E82C3301' })),
    '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  );
});

test('a key that is not a UUID is a 400', () => {
  assert.throws(
    () => requestKeyOf(request({ 'Idempotency-Key': 'nope' })),
    (error) => error instanceof HttpError && error.status === 400,
  );
});

test('the fingerprint differs by path and by body', () => {
  const a = fingerprintOf(request({}), { n: 1 });
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(a, fingerprintOf(request({}), { n: 1 }));
  assert.notEqual(a, fingerprintOf(request({}), { n: 2 }));
  assert.notEqual(a, fingerprintOf(request({}, '/other'), { n: 1 }));
});

test('without a key the work simply runs and nothing is stored', async () => {
  const client = {
    query: async () => {
      throw new Error('no query expected');
    },
  } as unknown as PoolClient;
  assert.equal(await oncePerKey(client, undefined, 'f', async () => 'done'), 'done');
});
