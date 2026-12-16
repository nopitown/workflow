import { createDb } from '../src/db.js';

export const admin = { id: 1, role: 'admin' };
export const support = { id: 2, role: 'support' };

export const sampleDb = () =>
  createDb({
    customers: [
      { id: 1, name: 'Ana', email: 'ana@example.com' },
      { id: 2, name: 'Luis', email: 'luis@example.com' },
    ],
    orders: [
      { id: 10, customerId: 1, total: 2500, status: 'paid', placedAt: '2026-11-01T10:00:00Z', dueAt: '2026-11-05T00:00:00Z' },
      { id: 11, customerId: 2, total: 900, status: 'shipped', placedAt: '2026-11-02T10:00:00Z', dueAt: '2026-11-06T00:00:00Z' },
      { id: 12, customerId: 1, total: 4000, status: 'paid', placedAt: '2026-11-20T10:00:00Z', dueAt: '2026-11-25T00:00:00Z' },
    ],
  });
