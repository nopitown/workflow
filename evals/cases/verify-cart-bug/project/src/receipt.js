import { cartTotal } from './cart.js';

const dollars = (cents) => `$${(cents / 100).toFixed(2)}`;

export function receipt(items) {
  const lines = items.map((item) => `${item.quantity} x ${item.name} @ ${dollars(item.price)}`);
  return [...lines, `Total: ${dollars(cartTotal(items))}`].join('\n');
}
