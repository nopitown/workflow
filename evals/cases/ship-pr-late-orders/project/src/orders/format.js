import { dollars, isoDay } from '../shared/format.js';

export const orderSummary = (order) => `#${order.id} ${isoDay(order.placedAt)} ${dollars(order.total)}`;
