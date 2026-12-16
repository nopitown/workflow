import { exportCustomers } from '../customers/service.js';
import { LateOrdersManager } from '../orders/late-orders-manager.js';
import { listOrders } from '../orders/service.js';
import { pageFrom } from '../shared/pagination.js';

const routes = {
  '/orders': async ({ db, query }) => ({ status: 200, body: await listOrders(db, pageFrom(query)) }),
  '/orders/late': async ({ db }) => ({ status: 200, body: await new LateOrdersManager(db).list() }),
  '/orders/late/export': async ({ db }) => ({ status: 200, body: await new LateOrdersManager(db).export() }),
  '/customers/export': async ({ db, user }) => {
    if (user.role !== 'admin') return { status: 403 };
    return { status: 200, body: await exportCustomers(db) };
  },
};

export async function handle({ path, user, query = {}, db }) {
  if (!user) return { status: 401 };
  const route = routes[path];
  if (!route) return { status: 404 };
  return route({ db, user, query });
}
