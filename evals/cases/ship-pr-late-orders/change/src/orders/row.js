import { daysLate, dollars, isoDay } from '../shared/format.js';

export const orderRow = (order, now) => ({
  ...order,
  summary: `#${order.id} ${isoDay(order.placedAt)} ${dollars(order.total)}`,
  daysLate: daysLate(order, now),
});
