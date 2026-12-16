import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCoupon, couponLine } from '../src/coupon.js';

const items = [{ name: 'Mug', price: 1200, quantity: 5 }];

test('applies a fixed coupon', () => {
  assert.equal(applyCoupon(items, { code: 'A', type: 'fixed', value: 500, minimum: 2000 }), 5500);
});

test('applies a percent coupon', () => {
  assert.equal(applyCoupon(items, { code: 'B', type: 'percent', value: 10, minimum: 5000 }), 5400);
});

test('shows what the coupon saved', () => {
  assert.equal(couponLine(items, { code: 'A', type: 'fixed', value: 500, minimum: 2000 }), 'Coupon A: -$5.00');
});
