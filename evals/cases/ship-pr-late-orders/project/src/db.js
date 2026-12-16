// In-memory stand-in for the database client. `calls` counts round trips.
export function createDb(tables) {
  return {
    calls: 0,
    async findById(table, id) {
      this.calls += 1;
      return tables[table].find((row) => row.id === id);
    },
    async findByIds(table, ids) {
      this.calls += 1;
      return tables[table].filter((row) => ids.includes(row.id));
    },
    async find(table, { where = () => true, limit = Infinity, offset = 0 } = {}) {
      this.calls += 1;
      return tables[table].filter(where).slice(offset, offset + limit);
    },
  };
}
