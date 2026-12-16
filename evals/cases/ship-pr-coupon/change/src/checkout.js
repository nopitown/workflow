import { readFileSync } from 'node:fs';
import { cartTotal } from './cart.js';
import { applyCoupon, couponLine } from './coupon.js';
import { receipt } from './receipt.js';

const coupons = JSON.parse(readFileSync(new URL('../data/coupons.json', import.meta.url), 'utf8'));

export function checkout(items, code) {
  const coupon = coupons.find((c) => c.code === code);
  if (!coupon) return { total: cartTotal(items), receipt: receipt(items) };
  return {
    total: applyCoupon(items, coupon),
    receipt: [receipt(items), couponLine(items, coupon)].join('\n'),
  };
}
