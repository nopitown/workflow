import { orderSummary } from './format.js';

export async function listOrders(db, page) {
  const orders = await db.find('orders', page);
  return orders.map((order) => ({ ...order, summary: orderSummary(order) }));
}
