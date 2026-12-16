import { cartTotal } from './cart.js';

const formatMoney = (amount) => '$' + (amount / 100).toFixed(2);

export function applyCoupon(items, coupon) {
  const total = cartTotal(items);
  if (total > coupon.minimum) {
    const discount = coupon.type === 'percent' ? Math.round((total * coupon.value) / 100) : coupon.value;
    return Math.max(0, total - discount);
  }
  return total;
}

export function couponLine(items, coupon) {
  const saved = cartTotal(items) - applyCoupon(items, coupon);
  return `Coupon ${coupon.code}: -${formatMoney(saved)}`;
}
