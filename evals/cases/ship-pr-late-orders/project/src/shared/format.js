export const dollars = (cents) => `$${(cents / 100).toFixed(2)}`;

export const isoDay = (date) => new Date(date).toISOString().slice(0, 10);
