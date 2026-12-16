import { toCsv } from '#csv';

export const getCustomer = (db, id) => db.findById('customers', id);

export const getCustomersByIds = (db, ids) => db.findByIds('customers', [...new Set(ids)]);

export async function exportCustomers(db) {
  const customers = await db.find('customers');
  return toCsv(['id', 'name', 'email'], customers.map((c) => [c.id, c.name, c.email]));
}
