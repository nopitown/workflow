import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle } from '../src/http/router.js';
import { admin, sampleDb, support } from './fixtures.js';

test('requires a user', async () => {
  assert.equal((await handle({ path: '/orders', db: sampleDb() })).status, 401);
});

test('answers 404 for unknown paths', async () => {
  assert.equal((await handle({ path: '/nope', user: admin, db: sampleDb() })).status, 404);
});

test('lists orders with a summary', async () => {
  const response = await handle({ path: '/orders', user: support, query: { limit: '1' }, db: sampleDb() });
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.map((order) => order.summary), ['#10 2026-11-01 $25.00']);
});

test('exports customers as CSV', async () => {
  const response = await handle({ path: '/customers/export', user: admin, db: sampleDb() });
  assert.equal(response.body, 'id,name,email\n1,Ana,ana@example.com\n2,Luis,luis@example.com');
});

test('only admins export customers', async () => {
  assert.equal((await handle({ path: '/customers/export', user: support, db: sampleDb() })).status, 403);
});
