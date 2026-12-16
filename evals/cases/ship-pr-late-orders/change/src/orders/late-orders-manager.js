import { exportLateOrders, listLateOrders } from './service.js';

export class LateOrdersManager {
  constructor(db) {
    this.db = db;
  }

  list(now) {
    return listLateOrders(this.db, now);
  }

  export(now) {
    return exportLateOrders(this.db, now);
  }
}
