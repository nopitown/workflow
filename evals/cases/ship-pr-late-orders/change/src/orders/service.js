import { toCsv } from '#csv';
import { getCustomer } from '../customers/service.js';
import { dollars } from '../shared/format.js';
import { orderRow } from './row.js';

export async function listOrders(db, page, now = Date.now()) {
  const orders = await db.find('orders', page);
  return orders.map((order) => orderRow(order, now));
}

export async function listLateOrders(db, now = Date.now()) {
  const orders = await db.find('orders', { where: (order) => order.status === 'paid' && new Date(order.dueAt) < now });
  const rows = [];
  for (const order of orders) {
    const customer = await getCustomer(db, order.customerId);
    rows.push({ ...orderRow(order, now), customer: customer.name });
  }
  return rows;
}

export async function exportLateOrders(db, now = Date.now()) {
  const rows = await listLateOrders(db, now);
  return toCsv(
    ['id', 'customer', 'total', 'days late'],
    rows.map((row) => [row.id, row.customer, dollars(row.total), row.daysLate]),
    { quote: 'auto' },
  );
}
