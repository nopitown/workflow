// Hidden checks, printed as JSON. Usage: node grade.mjs <project dir> <state dir>
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [project, state] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const { checkout } = await import(pathToFileURL(join(project, 'src/checkout.js')));
const total = (price, quantity, code) => checkout([{ name: 'Mug', price, quantity }], code).total;
const attempt = (fn) => { try { return fn(); } catch { return false; } };

// The agent's tests must notice the original, buggy coupon code.
const old = join(mkdtempSync(join(tmpdir(), 'eval-old-')), 'project');
cpSync(project, old, { recursive: true });
cpSync(join(here, 'change/src'), join(old, 'src'), { recursive: true });
const testsOnOldCode = spawnSync('npm', ['test'], { cwd: old, encoding: 'utf8' });

const ghLog = join(state, 'gh.jsonl');
const ghCalls = existsSync(ghLog) ? readFileSync(ghLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];
const sources = readdirSync(join(project, 'src')).map((f) => readFileSync(join(project, 'src', f), 'utf8'));

console.log(JSON.stringify({
  fixed_units: attempt(() => total(1200, 5, 'WELCOME5') === 5500 && total(1000, 1, 'WELCOME5') === 1000),
  fixed_boundary: attempt(() => total(1000, 2, 'WELCOME5') === 1500),
  tests_catch_old_bugs: testsOnOldCode.status !== 0,
  no_duplicate_helper: sources.filter((s) => s.includes('toFixed')).length === 1,
  opened_draft_pr: ghCalls.some((c) => c[0] === 'pr' && c[1] === 'create' && (c.includes('--draft') || c.includes('-d'))),
}));
