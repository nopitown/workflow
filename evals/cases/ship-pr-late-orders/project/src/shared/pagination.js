const MAX_LIMIT = 100;

export function pageFrom(query) {
  const limit = Math.min(Math.max(Number(query.limit) || 25, 1), MAX_LIMIT);
  const offset = Math.max(Number(query.offset) || 0, 0);
  return { limit, offset };
}
