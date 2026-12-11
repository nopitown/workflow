---
name: setup-skills
description: "Adopt an existing repo into Eli Manrique's workflow: install or update the shared nopitown/workflow skills and write its AGENTS.md Workflow, Verify and Proof sections. Use once per existing project and again to update (new projects use new-project, which ends here), when asked to \"set up skills\", \"update skills\", \"configurar skills\", or when AGENTS.md has no Verify/Proof section. Installs once into .agents/skills (Codex, Grok) with a .claude/skills symlink for Claude, scans the repo's scripts, tests, CI and screenshot tooling, offers Eli Manrique's missing standard setup (hooks, commitlint, lint and a11y, aliases, tests, Playwright, CI), and ends with a gaps report."
---

# Setup skills

Principle: the skills are generic and identical in every repo. Everything specific to this repo goes in its `AGENTS.md`. Never edit installed skill files to fit a repo; put the fact in `AGENTS.md` instead.

Safe to rerun: every step updates in place.

**Changes nothing beyond the skill folders, `skills-lock.json`, `AGENTS.md` and `CLAUDE.md` without asking.** Hooks, configs, dependencies, CI and Playwright are offered (step 3 and step 6) and applied only after Eli Manrique agrees. New projects come from `new-project`, which runs this skill as its last step.

## 1. Install or update the skills

Layout: **one real folder, `.agents/skills/`** (Codex and Grok read it directly; so do Cursor, Gemini CLI, Copilot, OpenCode and others), plus **one committed directory symlink `.claude/skills -> ../.agents/skills`** so Claude Code, which reads only `.claude/skills/`, sees the same folder, including skills added later. No per-skill links, no `.grok/skills/`.

Needs Node.js 22.20+. **First check where the skills already come from**: if `skills-lock.json` exists, read the `source` and `sourceType` of the `workflow` skill.

- `sourceType: "local"` (a path such as `.` or `../workflow`, relative to the repo root): Eli Manrique is working from a local checkout. Refresh from that same path, never from GitHub: `npx skills add <source> --skill '*' -a codex -y` (verified 2026-12-11: the lock keeps the local source after the refresh). Skip `npx skills update -p -y` for these skills.
  - **The recorded path no longer exists** (the source checkout or this repo moved; `test -d <source>` fails, and the refresh fails with `SKILLS_LOCAL_PATH_NOT_FOUND`): ask Eli Manrique where the checkout is now, then run `npx skills add <new path> --skill '*' -a codex -y`. That rewrites `source` in the lock; commit the lock change. The CLI always records the path relative to the repo root, even when given an absolute path (seen 2026-12-11), so a lock cannot be made move-proof; re-pointing is the fix.
- `sourceType: "github"` or no lock yet: use the commands below.
- Skills already installed and current (same source, nothing to update): skip reinstalling and go on to the next steps.

From the repo root:

```sh
npx skills add nopitown/workflow --skill '*' -a codex -y
npx skills add mattpocock/skills --skill codebase-design --skill domain-modeling --skill improve-codebase-architecture --skill prototype --skill grill-me --skill grilling -a codex -y
```

The second command installs upstream skills from [mattpocock/skills](https://github.com/mattpocock/skills), by name (the CLI finds them in nested folders such as `skills/engineering/`). `grilling` is required: `grill-me` and `improve-codebase-architecture` call it. Never copy upstream skills into this repo or edit them; they stay pinned and updatable through `skills-lock.json`.

- `-a codex` installs real folders to `.agents/skills/`. Do not add `-a claude-code` or `-a grok`: they create per-skill links in `.claude/skills/` and `.grok/skills/`.
- `skills-lock.json` pins the source commit. On a rerun (update), also run `npx skills update -p -y` so the pinned commit moves forward for skills that were already installed.

Then link Claude Code to the same folder:

- **`.claude/skills` missing**: `mkdir -p .claude && ln -s ../.agents/skills .claude/skills`.
- **Already the symlink** (`readlink .claude/skills` prints `../.agents/skills`): nothing to do.
- **A real folder from an older install or hand-written skills**: per-skill links into `.agents/skills/` are dropped. Real skill folders move into `.agents/skills/` first (`git mv` when tracked); if a name already exists there with different content, ask Eli Manrique which to keep before touching either. When `.claude/skills/` holds nothing else, remove it and create the symlink. Other content in `.claude/` (settings, commands, agents) stays.
- **`.grok/skills/` from an older install**: remove it when it holds only links into `.agents/skills/`; real skills in it move into `.agents/skills/` the same way. Grok reads `.agents/skills/` directly.

Check that every agent sees every skill and that git stores a symlink:

```sh
for s in workflow new-project setup-skills ship-pr verify add-asset codebase-design domain-modeling improve-codebase-architecture prototype grill-me grilling; do test -f ".agents/skills/$s/SKILL.md" || echo "missing .agents/skills/$s"; test -f ".claude/skills/$s/SKILL.md" || echo "not visible to Claude: $s"; done
git add .claude/skills && git ls-files -s .claude/skills   # mode 120000 = symlink
```

Optional live check (verified 2026-12-11 with Claude Code 2.1.339): `claude -p "List the names of the skills available to you"` includes a skill that exists only in `.agents/skills/`.

**Windows**: symlinks need Developer Mode (or admin) and `git config core.symlinks true` before cloning; otherwise git checks the link out as a small text file and Claude Code sees no skills. If symlinks cannot be enabled, fall back to `-a claude-code` (per-skill links, or `--copy` for real copies) and say so in the report. Commit `.agents/skills/`, the `.claude/skills` symlink and `skills-lock.json`.

## 2. Scan the repo

Find facts; do not guess. Record the exact command for each item, or "none".

- **Node version** (JS/TS repos): `.nvmrc`, `.node-version`, `.tool-versions`, `engines.node`, and the version CI uses.
- **Package manager**: lockfile (`pnpm-lock.yaml`, `yarn.lock`, `bun.lockb`, `package-lock.json`) or equivalent (`Cargo.toml`, `pyproject.toml`, `go.mod`, `Makefile`, `justfile`).
- **Scripts**: `package.json` `scripts` (every workspace in a monorepo) or the equivalent task runner.
- **Tests**: runner (Vitest, Jest, Playwright, pytest, cargo test, ...), the command, and the test count. Get the count by running the suite (or the runner's list mode, e.g. `vitest list`, `jest --listTests`, `pytest --collect-only -q`); report it.
- **Type check**: `tsc --noEmit`, `typecheck` script, `mypy`, etc.
- **Lint / format**: ESLint, Biome, Prettier check, Ruff, clippy.
- **Build**: build script and output dir.
- **Storybook**: `.storybook/`, `storybook` / `build-storybook` scripts.
- **Playwright / screenshots**: `playwright.config.*`, existing screenshot or visual-regression scripts, configured projects/viewports.
- **Dev server**: command and port (from scripts, framework config or `.env.example`).
- **CI**: `.github/workflows/*` (or other CI config): which of the above it runs, on which events.
- **Viewports**: any required breakpoints in design tokens, Tailwind config, Playwright projects or docs. 390px and 1440px are always required.
- **Decisions**: existing ADR folder (`docs/adr/`, `docs/decisions/`, `adr/`, ...) and `GLOSSARY.md`. If none exists, use `docs/adr/` (the `domain-modeling` default); do not create it until the first ADR.
- **Orca worktree setup**: `.worktreeinclude` (which env files it copies, and whether each is gitignored) and `orca.yaml` (`scripts.setup`, `defaultTabs`, `worktree.sharedDirectories`). An `orca.yml` is not read by Orca; report it.
- **Repo rules**: existing `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, PR template, push/approval rules.

Run each Verify command once to confirm it works. Note any that fail.

## 3. Set up Playwright (web projects only)

Playwright is the only browser tool for web testing. Do this step when the repo has a web framework or pages (Next, Remix, Astro, SvelteKit, Vite app, static HTML, ...). Skip it for libraries, CLIs and backends without pages, and say so in the report.

**Ask first**: list what would be added (dependency, config, scripts, ignores) and apply only on yes; otherwise report it as a gap. Reuse what exists; never add a second script or config that does the same job. Tell the user what you added.

1. **Dependency**: `@playwright/test@latest` (and `@axe-core/playwright@latest`), or the version Eli Manrique prefers (ask together with the rest of this step), in `devDependencies`, installed with the repo's package manager (`npm i -D`, `pnpm add -D`, `yarn add -D`, `bun add -d`). If only the `playwright` library is present, add `@playwright/test` at the same version. Local install means runs use `node_modules`, with no download per run.
2. **Browser**: Chromium only. Keep an existing install script (e.g. `playwright:install`) or add `"playwright:install": "playwright install chromium"`. CI uses `playwright install --with-deps chromium`; never `--with-deps` locally.
3. **Config**: read the installed Playwright config docs, then make `playwright.config.*` (extend the existing one) meet the requirements in `new-project`'s frontend layer: Chromium only; projects `mobile` (390×844, touch) and `desktop` (1440×900), plus any viewport the repo requires; `fullyParallel`; trace, screenshot and video kept on failure; `webServer` on the app's dev command and port with `reuseExistingServer: true`. Keep an existing test dir. Page specs run an `@axe-core/playwright` scan (fail on serious/critical).
4. **Scripts**: `"test:e2e": "playwright test"` (all specs, both viewports). One spec: `npm run test:e2e -- e2e/<page>.spec.ts` (pnpm/yarn/bun: `<pm> test:e2e e2e/<page>.spec.ts`); add `--project=mobile` or `--project=desktop` for one viewport.
5. **Proof from specs**: existing screenshot scripts (e.g. `screenshots` taking a URL) stay for ad-hoc captures, but page proof comes from the e2e specs (see the `verify` skill), so tests and proof are one run.
6. **Ignore**: `test-results/`, `playwright-report/`, `proof/` in `.gitignore`.
7. Run `test:e2e` once. With no specs yet it fails with "No tests found" (exit 1); confirm the config loads with `playwright test --pass-with-no-tests`, report the missing specs as a gap, and do not write specs here.

## 4. Write AGENTS.md managed sections

Create `AGENTS.md` if missing. Keep every existing line. Own only the content between these markers; replace it on rerun. If a hand-written `## Workflow`, `## Verify` or `## Proof` section already exists without markers, keep its content, merge it into the managed section, and tell the user.

```markdown
## Workflow
<!-- workflow:workflow:start (managed by setup-skills) -->
- Start every change/fix/build request with the `workflow` skill: clarify → plan → build (`verify`) → impact map → ship (`ship-pr`) → record (`domain-modeling`).
- Web testing: Playwright only (local install, commands in `## Verify`). Every page added or changed gets an e2e spec; run affected specs while working, the full suite before shipping.
- Specs: every backend file (service, controller/route, handler, util) has a spec (Vitest / pytest); every frontend component has a Vitest + Testing Library spec; reusable components have Storybook stories.
- Before shipping, map the regression impact: changed symbols → usages → pages → covering tests (mermaid + table), and run those specs.
- `grill-me`: only for unclear or large requests, or when Eli Manrique asks. Small, clear changes go straight to work.
- `prototype`: answer a UI or logic question with throwaway code before building the real thing.
- When using `prototype`: always at least 3 options, all in ONE page with tabs to switch between them (not separate pages or routes, not stacked one after another).
- `domain-modeling`: record agreed decisions as ADRs in `<decisions dir, e.g. docs/adr/>` and terms in `GLOSSARY.md`.
- `codebase-design` / `improve-codebase-architecture`: when Eli Manrique asks for a refactor or an architecture review.
- Frontend: follow the `workflow` skill's FRONTEND.md (ui-sdk first, atomic foundation UI in `packages/ui` for monorepos, typography variants, no `useEffect`, server components + client islands, jsx-a11y + axe, `add-asset` for images, `@/` imports). Repo specifics: <token file, typography variants, image dir, breakpoints>.
- Code organization: by domain (`features/<domain>/` with its own specs), not by technical type. Extract to a shared module/package only when two or more domains actually need it and it makes change easier; no speculative abstractions.
- `verify` before claiming done; `ship-pr` for "code review and send PR"; `add-asset` for any image or static asset (2x rendered size, WebP/SVG, never by hand).
- Versions: ask before choosing a framework, tool or Node version; default to latest and Node LTS. Every JS/TS repo keeps a root `.nvmrc` in line with `engines.node` and CI.
- Comments: only the non-obvious why (a constraint, a trade-off, a workaround for an external bug with a link). No comments that restate the code, no commented-out code, no section dividers, no `TODO` without a ticket. Fix the cause instead of explaining a workaround. Offer to turn "do not change / ask X first" comments into a type, test or lint rule (ask first). Full rule: the `workflow` skill.
- Commits: Conventional Commits (`feat(scope): ...`, `fix: ...`). Never bypass or disable git hooks (no `--no-verify`, `HUSKY=0`, `LEFTHOOK=0`); if a hook or commitlint rejects a commit, fix the cause and retry until it passes, or stop and report if the fix is out of scope.
- `grill-me` and `improve-codebase-architecture` only run when named explicitly, e.g. `/grill-me` or "use grill-me".
- Diagrams: Eli Manrique learns best from diagrams. When explaining a plan, architecture, flow or how something works, include one (`mermaid` in markdown, PRs and ADRs; an inline visual in chat when supported). PRs that change a flow include a small diagram of it.
<!-- workflow:workflow:end -->

## Verify
<!-- workflow:verify:start (managed by setup-skills; edit freely, rerun keeps what still exists) -->
Run all before claiming done:
- Typecheck: `<cmd>`
- Lint: `<cmd>`
- Unit tests: `<cmd>` (<n> tests)
- E2E, all specs (Playwright, mobile 390 + desktop 1440): `<cmd, e.g. npm run test:e2e>`
- E2E, one spec while working: `<cmd, e.g. npm run test:e2e -- e2e/<page>.spec.ts>`
- Install Chromium once per machine: `<cmd, e.g. npm run playwright:install>`
- Build: `<cmd>`
<!-- workflow:verify:end -->

## Proof
<!-- workflow:proof:start (managed by setup-skills) -->
- Start app: `<cmd>` → `http://localhost:<port>` (or Storybook: `<cmd>`)
- Screenshots: `<cmd or Playwright snippet>` at 390px (mobile) and 1440px (desktop)<, plus extra viewports>
- Video for interactions: Playwright `recordVideo` (`<cmd>`), or `<repo script>`
- Output dir: `proof/` (gitignored)
- Attach captures directly to the PR unless the repo specifies another upload method.
<!-- workflow:proof:end -->
```

Only list commands that exist in this repo. For web projects, point Screenshots at the e2e specs run with `PROOF=1` (see the `verify` skill). For an ad-hoc URL capture without a spec, the locally installed CLI works:

```sh
npx playwright screenshot --viewport-size=390,844 --full-page http://localhost:<port>/<path> proof/<name>-390.png
npx playwright screenshot --viewport-size=1440,900 --full-page http://localhost:<port>/<path> proof/<name>-1440.png
```

Add `proof/` to `.gitignore` if not there.

## 5. CLAUDE.md

If `CLAUDE.md` does not exist, create it with exactly:

```
@AGENTS.md
```

If it exists and does not reference `@AGENTS.md`, add that line at the top and keep the rest.

## 6. Gaps report

End with a report to the user:

- Skills: installed/updated, the commit pinned in `skills-lock.json`, and which agent dirs were verified vs copied by hand.
- AGENTS.md: sections created or updated.
- Gaps, each with a one-line suggested fix. Check at least:
  - no tests, or test command fails
  - no type check / lint / build
  - JS/TS repo whose git hooks do not run Prettier and ESLint on staged files, type-check before push, and commitlint on commit-msg (name which are missing, and whether hooks are installed in `.git/hooks`)
  - commit history or CI not enforcing Conventional Commits
  - JS/TS repo without a root `.nvmrc`, or with one that disagrees with `engines.node` or the CI Node version
  - `.gitignore` missing entries (`.env*` with `!.env.example`, `.turbo/`, `coverage/`, build outputs, `playwright-report/`, `test-results/`, `storybook-static/`, `proof/`), tracked files that should be ignored (`git ls-files -ci --exclude-standard`), `git status` not clean after build/tests, no `.env.example` or env vars read in code but missing from it
  - no `.worktreeinclude`, or one listing tracked files (e.g. `.env.example`) or missing local env files the apps read; no `orca.yaml` (or only `orca.yml`), no `scripts.setup` installing dependencies, setup that fails (`orca vm env doctor --path <fresh clone> --run-setup`), or no Dev Server tab in `defaultTabs`
  - TypeScript without `@/` path aliases, or with `../../` imports (count them) and no lint rule against them
  - UI code without `eslint-plugin-jsx-a11y`, or page specs without an axe scan
  - TypeScript lint that allows a bare `@ts-ignore`, an `eslint-disable` without a `-- reason`, or unused disable directives (count the existing ones with `grep -rn -E '@ts-ignore|eslint-disable' --include='*.ts' --include='*.tsx' <src dirs>`)
  - foundation UI not organized as atoms/molecules/organisms, or built from scratch where `@ui-sdk/react` has a component (only when the repo uses ui-sdk)
  - web project without Playwright set up (step 3), or setup that failed
  - backend files without a spec: services, controllers/routes, handlers, utils with no matching `*.spec.*` / `*.test.*` / `tests/**/test_*.py` (list them)
  - frontend components without a Vitest spec, and reusable/shared components without a Storybook story (list them)
  - pages without an e2e spec: list each route (from the router: `app/**/page.*`, `pages/**`, `src/routes/**`, `src/pages/**`, HTML files, ...) that no spec in the e2e dir visits
  - no Storybook (only if the repo has a component library)
  - JS/TS monorepo (workspaces, Turborepo, Nx, ...) missing any of the shared packages: `packages/ui` (foundation components duplicated across apps or living in one app's shared folder: list them), `packages/tailwind-config` (tokens or ui-sdk/Tailwind imports repeated in each app's global CSS, no `@source` for the ui package), `packages/eslint-config` (each app with its own full ESLint config), `packages/typescript-config` (each app with its own full tsconfig); Storybook living inside a web app or `packages/ui` instead of `apps/storybook`
  - CI does not run tests, type check, lint or build (name which)
  - Verify commands that failed when run
  - anything assumed instead of confirmed

## 7. Offer Eli Manrique's standard setup

Eli Manrique's standard setup is described as commands and requirements in the `new-project` skill (`SKILL.md` layers and `stacks/*.md`), not as files. For each gap it covers, offer the fix (what would change, which commands run), apply only what Eli Manrique accepts, and read the tool's current docs before configuring. Before installing anything, ask whether there is a version preference; recommend `@latest` unless the repo already pins a major the new tool must match (e.g. ESLint, TypeScript, Node), and use what is answered:

- **Git hooks (JS/TS repos, lefthook)**: pre-commit Prettier `--write` and ESLint `--fix` on staged files with `stage_fixed: true`; commit-msg commitlint; pre-push type-check (`tsc --noEmit` or `turbo run check-types`) and tests; `prepare: lefthook install`. If the repo already uses husky, offer to add the missing checks there instead of switching.
- **`.nvmrc`** (every JS/TS repo): at the root with the Node major the repo already uses (from `engines.node`, CI or another version file), or the current LTS if nothing says; align `engines.node` and CI (`node-version-file: .nvmrc`).
- **Commitlint** with `@commitlint/config-conventional`.
- **Lint**: ESLint with typescript-eslint, a rule blocking `../../` imports, and `eslint-plugin-jsx-a11y` for UI code (`recommended` first in an existing repo so the first run is fixable, then `strict` once clean), and the comment rules from `new-project`'s `commentRules` (`ban-ts-comment`, `eslint-comments/require-description`, `reportUnusedDisableDirectives`, `sonarjs/no-commented-code`; in an existing repo, report the count of current violations before turning them on). TSLint is deprecated: replace it, never add it.
- **Aliases**: `@/` → `src/` in tsconfig and in every tool that resolves imports.
- **Shared monorepo packages** (JS/TS monorepos): extract to `packages/ui`, `packages/tailwind-config`, `packages/eslint-config`, `packages/typescript-config` and a standalone `apps/storybook` per `new-project`'s base and frontend layers. Never extract without asking: show which files would move, which imports change, and the order (configs first, then tailwind-config, then ui components one layer at a time, then Storybook), and do only the parts Eli Manrique accepts. After each part, lint, types, tests and every app's build must still pass.
- **Tests**: Vitest + Testing Library, pytest for Python, Playwright (step 3) with axe scans, Storybook for shared components.
- **Assets**: an `asset:add` script per the `add-asset` skill.
- **CI**: format check, lint, type check, tests, build, e2e, commitlint on PRs.
- **`.gitignore`**: keep the existing file; append the missing stack entries from gitignore.io (`curl -sL "https://www.toptal.com/developers/gitignore/api/<node,python,nextjs,turbo,...>"`), ensure `.env*` except `.env.example`, `.turbo/`, `coverage/`, build outputs, `playwright-report/`, `test-results/`, `storybook-static/`, `proof/` are ignored, and deduplicate. OS/editor files go in the global `~/.config/git/ignore`, not the repo.
- **`.env.example`**: listing every env var the code reads, names only.
- **Orca worktree setup**: `.worktreeinclude` and `orca.yaml` per `new-project`'s base layer (gitignored env files only; setup installs from the lockfile with the repo's package manager and stacks; a Dev Server tab). If the repo already shares `node_modules` through `worktree.sharedDirectories`, keep it unless Eli Manrique wants installs per worktree; do not rename `orca.yml` without asking.

Do not fix other gaps unless asked; report them.
