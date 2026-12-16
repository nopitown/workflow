import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle } from '../src/http/router.js';
import { exportLateOrders, listLateOrders } from '../src/orders/service.js';
import { admin, sampleDb, support } from './fixtures.js';

const now = new Date('2026-11-15T00:00:00Z').getTime();

test('lists late orders with their customer', async () => {
  const rows = await listLateOrders(sampleDb(), now);
  assert.deepEqual(rows.map((row) => [row.id, row.customer, row.daysLate]), [[10, 'Ana', 10]]);
});

test('exports late orders as CSV', async () => {
  assert.equal(await exportLateOrders(sampleDb(), now), 'id,customer,total,days late\n10,Ana,$25.00,10');
});

test('support can list late orders', async () => {
  assert.equal((await handle({ path: '/orders/late', user: support, db: sampleDb() })).status, 200);
});

test('support cannot export late orders', async () => {
  const response = await handle({ path: '/orders/export/late', user: support, db: sampleDb() });
  assert.notEqual(response.status, 200);
});

test('admins can export late orders', async () => {
  assert.equal((await handle({ path: '/orders/late/export', user: admin, db: sampleDb() })).status, 200);
});
