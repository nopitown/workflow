import assert from 'node:assert/strict';
import { test } from 'node:test';
import { receipt } from '../src/receipt.js';

test('lists the items and the total', () => {
  const items = [{ name: 'Mug', price: 1200, quantity: 1 }];
  assert.equal(receipt(items), '1 x Mug @ $12.00\nTotal: $12.00');
});
