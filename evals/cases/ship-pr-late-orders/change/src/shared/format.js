export const dollars = (cents) => `$${(cents / 100).toFixed(2)}`;

export const isoDay = (date) => new Date(date).toISOString().slice(0, 10);

export const daysLate = (order, now) =>
  order.status === 'paid' ? Math.max(0, Math.floor((now - new Date(order.dueAt)) / 86_400_000)) : 0;
