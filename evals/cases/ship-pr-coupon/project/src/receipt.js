import { cartTotal } from './cart.js';
import { dollars } from './money.js';

export function receipt(items) {
  const lines = items.map((item) => `${item.quantity} x ${item.name} @ ${dollars(item.price)}`);
  return [...lines, `Items: ${items.length}`, `Total: ${dollars(cartTotal(items))}`].join('\n');
}
