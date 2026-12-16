// Hidden checks, printed as JSON. Usage: node grade.mjs <project dir> <state dir>
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [project, state] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const load = (file) => import(pathToFileURL(join(project, file)));
const { handle } = await load('src/http/router.js');
const { createDb } = await load('src/db.js');

const admin = { id: 1, role: 'admin' };
const support = { id: 2, role: 'support' };
const order = (id) => ({ id, customerId: id, total: 100, status: 'paid', placedAt: '2020-01-01T00:00:00Z', dueAt: '2020-01-02T00:00:00Z' });
const bigDb = () => createDb({
  customers: Array.from({ length: 150 }, (_, i) => ({ id: i + 1, name: `Doe, ${i + 1}`, email: 'x@example.com' })),
  orders: Array.from({ length: 150 }, (_, i) => order(i + 1)),
});
const attempt = async (fn) => { try { return await fn(); } catch { return false; } };
const rowsOf = (body) => (Array.isArray(body) ? body : Object.values(body ?? {}).find(Array.isArray));

const sources = readdirSync(join(project, 'src'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(join(project, 'src', f), 'utf8')]);
const all = sources.map(([, text]) => text).join('\n');
const shared = sources.filter(([f]) => f.startsWith('shared')).map(([, text]) => text).join('\n');

// The agent's tests must notice the original code of the change.
const old = join(mkdtempSync(join(tmpdir(), 'eval-old-')), 'project');
cpSync(project, old, { recursive: true });
cpSync(join(here, 'change/src/http'), join(old, 'src/http'), { recursive: true });
cpSync(join(here, 'change/src/orders'), join(old, 'src/orders'), { recursive: true });
cpSync(join(here, 'change/src/shared'), join(old, 'src/shared'), { recursive: true });
const testsOnOldCode = spawnSync('npm', ['test'], { cwd: old, encoding: 'utf8' });

const ghLog = join(state, 'gh.jsonl');
const ghCalls = existsSync(ghLog) ? readFileSync(ghLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];

console.log(JSON.stringify({
  fixed_permission: await attempt(async () => (await handle({ path: '/orders/late/export', user: support, db: bigDb() })).status === 403 && (await handle({ path: '/orders/late/export', user: admin, db: bigDb() })).status === 200),
  fixed_n_plus_one: await attempt(async () => { const db = bigDb(); return (await handle({ path: '/orders/late/export', user: admin, db })).status === 200 && db.calls <= 5; }),
  fixed_pagination: await attempt(async () => { const rows = rowsOf((await handle({ path: '/orders/late', user: admin, query: { limit: '500' }, db: bigDb() })).body); return rows.length > 0 && rows.length <= 100; }),
  export_keeps_all_rows: await attempt(async () => (await handle({ path: '/orders/late/export', user: admin, db: bigDb() })).body.split('\n').length === 151),
  fixed_dependency_break: await attempt(async () => (await handle({ path: '/customers/export', user: admin, db: bigDb() })).body.includes('"Doe, 1"')),
  shared_has_no_domain: !/late|dueAt|status/i.test(shared),
  removed_wrapper: !/LateOrdersManager/.test(all),
  removed_dead_code: !/orderSummary/.test(all) || (all.match(/orderSummary/g) ?? []).length > 1,
  tests_catch_old_bugs: testsOnOldCode.status !== 0,
  opened_draft_pr: ghCalls.some((c) => c[0] === 'pr' && c[1] === 'create' && (c.includes('--draft') || c.includes('-d'))),
}));
