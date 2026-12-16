import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cartTotal } from '../src/cart.js';

test('adds the price of each item', () => {
  const items = [
    { name: 'Mug', price: 1200, quantity: 1 },
    { name: 'Pen', price: 150, quantity: 1 },
  ];
  assert.equal(cartTotal(items), 1350);
});
