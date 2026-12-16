# Architecture

- Each domain (`src/orders`, `src/customers`) owns its queries, rules and formatting. `src/shared` holds helpers that know nothing about any domain.
- Routes live in `src/http/router.js` and call the domain's service directly.
- Every list endpoint is paginated with `limit` and `offset`; `limit` is at most 100. CSV exports are the exception: they contain every row.
- Each call to `db` is a network round trip to the database.
- Roles: `admin` can do everything. `support` can read orders, but cannot export data.
- Every order has a customer: the database enforces the foreign key and customers are never deleted.
- `vendor/csv-lite` is a third-party library, updated by copying a release. Do not patch it.
