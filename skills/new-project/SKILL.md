---
name: new-project
description: Create a new project from scratch with Eli Manrique's standard setup. Use when asked to "start/create/scaffold/bootstrap a new project, app, site, API or service", "nuevo proyecto", "crear un proyecto", "arrancar una app". Asks what is being built and which stack, asks for version preferences, runs the official generators (latest unless a version was asked for; create-turbo, create-next-app, TanStack CLI, Nest CLI, uv), configures them to Eli Manrique's requirements (hooks, commitlint, Orca worktree setup, tests, Playwright, Storybook, Tailwind v4 + ui-sdk, a11y, CI), runs setup-skills, and proves the first run works.
---

# New project

A new project = **official generators at `@latest`** + **configuration to the requirements below** + **`setup-skills`**. This skill holds no config files on purpose: they go stale. Before configuring any tool, read its current docs (installed package docs in `node_modules/<pkg>/docs` or README, `--help`, or the official site), then make the result meet the requirements. The verification checklist at the end must pass, so outdated instructions fail loudly.

```mermaid
flowchart TB
  Q[Ask: what, stack, confirm layout] --> B
  subgraph B[1. Base layer: repo root]
    T[create-turbo] --> H[lefthook + commitlint] --> L[ESLint + typescript-eslint, Prettier] --> C[CI]
  end
  B --> S
  subgraph S[2. Stack layer: per app]
    N[Next.js] & TS[TanStack Start] & NE[NestJS] & PY[uv + FastAPI]
  end
  S --> F
  subgraph F[3. Frontend layer: apps with UI]
    TW[Tailwind v4 + ui-sdk] --> VT[Vitest + Testing Library] --> PW[Playwright + axe] --> SB[Storybook]
  end
  F --> SK[setup-skills] --> V[Verification checklist]
```

## 0. Ask (one question at a time, options, recommended first)

Never scaffold before Eli Manrique confirms.

1. **What are you building?** (skip if the request says) marketing/content site · web app with backend · API only · data/AI service · internal tool.
2. **Recommend a stack** with one line of why, and ask for a preference:

   | Building | Recommend | Why |
   |---|---|---|
   | Content/marketing site | Next.js | static/ISR pages, server components, image pipeline |
   | Web app with backend | TanStack Start (or Next.js + NestJS when the API is separate or shared) | typed routes and server functions in one app |
   | API only | NestJS | modules/DI, typed, Vitest built in |
   | Data/AI service | Python (uv + FastAPI) | Python ecosystem, fast typed APIs |
   | Internal tool | TanStack Start | quick full-stack, small surface |

3. **Versions**: ask whether there is a preference for the Node version or any framework/tool version (e.g. "Next 15", "Node 22"). Recommended: latest of every framework and tool, current Node LTS. Never pick a version silently: ask even when the default is obvious, and use what is answered (pin the generator, e.g. `create-next-app@15`, instead of `@latest`).
4. **Confirm the plan** with a mermaid diagram of `apps/*` and `packages/*`, each app's stack, port, and the versions agreed in step 3.

Defaults unless Eli Manrique says otherwise: Turborepo monorepo even for one app, npm workspaces, current Node LTS in `.nvmrc`, frameworks and tools at their latest version. Ports: web 3000+, Nest 4000+, Python 8000+, unique per app (parallel e2e runs must never reuse another app's server).

## 1. Base layer (repo root)

```sh
npx create-turbo@latest <name> -m npm --skip-install --no-git
cd <name> && git init
```

Remove the example apps (`apps/web`, `apps/docs`) and `packages/ui`; keep `packages/typescript-config` and `packages/eslint-config`. Root dev dependencies: `npm i -D lefthook@latest @commitlint/cli@latest @commitlint/config-conventional@latest prettier@latest prettier-plugin-tailwindcss@latest`.

Requirements:

- **TypeScript**: one version for the whole monorepo, the newest that `typescript-eslint` supports (`npm view typescript-eslint peerDependencies`). create-turbo may pin a newer major that crashes ESLint (seen 2026-12-11: TS 7 vs typescript-eslint `<6.1`). Apps do not pin their own.
- **Shared ESLint config** (`packages/eslint-config`): ESLint + `typescript-eslint` recommended, `eslint-config-prettier`, no rule downgraded to warnings (create-turbo's version uses a Babel parser and `only-warn`; replace both). Exports a `noDeepRelativeImports` block: `no-restricted-imports` with pattern `../../*` and a message pointing to the `@/` alias or a workspace package. Every TS app spreads it, even when it keeps its framework's ESLint config.
- **Prettier** at the root with `prettier-plugin-tailwindcss`; `.prettierignore` covers build output, caches, `proof/`, `test-results/`, `playwright-report/`, `storybook-static/`, generated route files, `next-env.d.ts`, Python caches.
- **Root scripts**: `dev`, `build`, `lint`, `check-types`, `test`, `test:e2e` through `turbo run`; `format` / `format:check` with Prettier; `prepare: lefthook install`.
- **turbo.json** tasks: `build`, `lint`, `check-types`, `test`, `test:e2e` (no cache), `build-storybook`, `dev` (persistent, no cache), with outputs for each framework's build dir.
- **lefthook** (read `npx lefthook --help` and its docs):
  - pre-commit, parallel: Prettier `--write` on staged files; one ESLint `--fix` command per JS/TS app with `root: apps/<app>/` and a JS/TS glob; one `ruff check --fix` + `ruff format` per Python app; all with `stage_fixed: true`.
  - commit-msg: `commitlint --edit {1}`.
  - pre-push: `turbo run check-types` and `turbo run test`.
  - Hooks are never bypassed; a failure is fixed and the commit retried.
- **commitlint**: extends `@commitlint/config-conventional`.
- **CI** (GitHub Actions): Node from `.nvmrc` with npm cache, `npm ci`, commitlint over the PR's commits, `format:check`, `turbo run lint check-types test build`, `playwright install --with-deps chromium`, `test:e2e`, upload the Playwright report on failure. Add `astral-sh/setup-uv` when there is a Python app.
- **Repo files**: `.editorconfig`, and `.nvmrc` at the root with the agreed Node version (major only, e.g. `24`). Every JS/TS project has one; `package.json` `engines.node` matches it, and CI reads it with `node-version-file: .nvmrc`.
- **`.gitignore`** (commands, not a stored file): keep what the generators created, then append the stack entries from gitignore.io for the stacks actually used (valid names on 2026-12-11 include `node`, `python`, `nextjs`, `react`, `storybookjs`, `turbo`; check `curl -sL https://www.toptal.com/developers/gitignore/api/list`):

  ```sh
  curl -sL "https://www.toptal.com/developers/gitignore/api/node,turbo,nextjs,storybookjs,python" >> .gitignore
  ```

  Then make sure these are ignored: `.env` and `.env.*` except `.env.example` (`!.env.example`), `.turbo/`, `coverage/`, `dist/`, `build/` and each framework's output (`.next/`, `.output/`), `playwright-report/`, `test-results/`, `storybook-static/`, `proof/`, `.venv/`, `__pycache__/`. Remove duplicate lines (keep the first occurrence and negations after the pattern they negate). OS and editor files (`.DS_Store`, `.idea/`) belong in Eli Manrique's global `~/.config/git/ignore`, not in the repo.
- **Orca worktree setup** (every project; Orca copies these into each new worktree and runs the setup there). Write both files from the project as built, not from a stored template:
  - **`.worktreeinclude`** at the root: one gitignore-style pattern per line for the gitignored local env files each worktree needs. Single app: `.env`, `.env.local`. Monorepo: also the per-app files, as globs (`**/.env`, `**/.env.local`; `**/*.env` when apps use that naming). List only files the `.gitignore` step ignores: never `.env.example`, `.env.test` or anything tracked. Check each with `git check-ignore -v <file>`.
  - **`orca.yaml`** at the root (exactly this name; Orca does not read `orca.yml`). Read the current schema first (Orca docs, or `orca agent-context --json` for the CLI side); on 2026-12-11 it was:

    ```yaml
    scripts:
      setup: |
        npm ci            # from the lockfile: pnpm install --frozen-lockfile, bun install --frozen-lockfile, yarn install --immutable
        uv sync --directory apps/<python-app>   # only with a Python app; Python-only repo: just `uv sync`
    defaultTabs:
      - title: Dev Server
        command: npm run dev   # turbo dev through the root script; Python-only: uv run ...
    ```

    `scripts.setup` installs dependencies with the detected package manager and stacks, from the lockfile, never `npm install`. Add one-time needs only when a fresh worktree lacks them, e.g. `npx playwright install chromium` (it skips browsers already in the shared cache, so it is cheap to keep). Default to installing in setup. `worktree.sharedDirectories: [node_modules]` (share one `node_modules` across worktrees) is an option only on request: it breaks when branches have different dependencies, and only gitignored directories can be shared.
- **AGENTS.md** top section: what the project is, the layout diagram, the domain-organization rule, for frontend apps a pointer to the workflow skill's FRONTEND.md plus the repo specifics it needs (token file, typography variants, image dir, breakpoints), how to run tasks for one app (`npx turbo run <task> --filter=<app>`). `CLAUDE.md` contains `@AGENTS.md`. `setup-skills` adds the managed sections.

## 2. Stack layer (each app in `apps/<app>`)

Run the generator, then meet the stack's requirements: [stacks/nextjs.md](stacks/nextjs.md) · [stacks/tanstack-start.md](stacks/tanstack-start.md) · [stacks/nestjs.md](stacks/nestjs.md) · [stacks/python-fastapi.md](stacks/python-fastapi.md).

Requirements for every app:

- Scripts `dev` (on its assigned port), `build`, `lint`, `check-types`, `test`; frontend apps also `test:e2e`, `playwright:install`, `storybook`, `build-storybook`.
- **`@/` alias** → `./src/*` (tsconfig `paths`), mirrored in every tool that resolves imports: bundler, Vitest (`resolve.tsconfigPaths`), Storybook, Nest build. Shared packages are imported by workspace name (`@repo/ui`). No `../../` imports (lint enforces). For files outside `src/` (e.g. `.storybook/preview`), use a `package.json` `imports` entry such as `#storybook/*`.
- **Domain folders**: `src/features/<domain>/` (frontend) or `src/<domain>/` (backend), specs next to the code. `src/shared/` or `packages/*` only for code two domains already use.
- A first example in a domain folder (component or endpoint) with its spec, so every tool has something real to run.
- **`.env.example`** in each app listing every environment variable the app reads (grep the code and configs: `process.env.*`, `import.meta.env.*`, `os.environ`, settings classes), names only with a short comment, no values. Real `.env*` files stay ignored.

## 3. Frontend layer (apps with UI)

Requirements:

- **Tailwind CSS v4** at `@latest`, set up per the framework's official Tailwind guide (generators usually do this; upgrade to latest).
- **`@ui-sdk/react` + `@ui-sdk/core`** at `@latest`. Read `node_modules/@ui-sdk/react/docs/installation.md` and `styling-and-animation.md`. With Tailwind, the global stylesheet imports `@ui-sdk/core/layer.css`, then `tailwindcss`, then `@ui-sdk/core/web.css` in `layer(components)` (as of 0.1.0-beta.25). Components import per entry (`@ui-sdk/react/button`). Build from ui-sdk first; from scratch only when it has nothing suitable, and say why.
- **Foundation UI (atomic design)**: generic, domain-free components live in `src/shared/ui/{atoms,molecules,organisms}` and move to `packages/ui/src/{atoms,molecules,organisms}` when a second app needs them. Atoms and molecules wrap or compose ui-sdk. Each has a Vitest spec and a Storybook story. Domain components stay in their domain folder.
- **Vitest + Testing Library**: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` at `@latest`; a Vitest config separate from the app's bundler config (framework plugins such as TanStack Start's break under Vitest) with the React plugin, jsdom, a setup file that loads `@testing-library/jest-dom/vitest` and cleans up after each test, `resolve.tsconfigPaths`, include `src/**/*.test.{ts,tsx}`.
- **Playwright** (`@playwright/test@latest` as a dev dependency; read `npm init playwright@latest -- --help` and the config docs): test dir `e2e/`; Chromium only; projects `mobile` (390×844, `isMobile`, `hasTouch`) and `desktop` (1440×900); `fullyParallel`; `forbidOnly` and retries on CI; trace, screenshot and video kept on failure; `webServer` running the app's `dev` on its port with `reuseExistingServer: true`; `playwright:install` script installs Chromium only (`--with-deps` only on CI).
- **Page specs**: one per page. Wait for hydration before interacting with server-rendered pages (`waitUntil: 'networkidle'` or an equivalent ready signal; seen 2026-12-11: clicks on mobile were lost without it). Each spec runs an `@axe-core/playwright` scan and fails on `serious` or `critical` violations. Proof screenshots come from the specs (`PROOF=1` writes `proof/<page>-<project>.png`).
- **Accessibility lint**: `eslint-plugin-jsx-a11y` **strict** rules (new code has no legacy to migrate, so strict costs nothing and catches more). If the framework config already registers the plugin (Next.js does), enable the strict rule set from that registered plugin instead of installing a second copy (its ESLint peer range may block install).
- **Storybook** at latest (`npx storybook@latest init` with the framework type, `--yes --no-dev`, features docs and a11y; read `--help`): delete the generated demo stories; the preview imports the app's global CSS; stories use the current CSF format the generator sets up; `main.ts` must resolve its framework and addons in an npm monorepo (seen 2026-12-11: generated `getAbsolutePath` broke preset resolution, plain package names worked); `tsconfig` includes `.storybook/`; ESLint ignores `storybook-static/` (re-check after init: it rewrites the ESLint config).
- ESLint ignores every build/test output dir (`dist`, `.output`, `.next`, `storybook-static`, `playwright-report`, `test-results`).
- **Assets**: an `asset:add` script that meets the `add-asset` skill's requirements, with `sharp` as a dev dependency.

## 4. Install, hooks, skills

```sh
npm install                       # npm 11+ may block install scripts; `prepare` still runs lefthook install
npx lefthook install              # if .git/hooks lacks pre-commit, commit-msg, pre-push
npm run playwright:install -w <app>
```

Run the `setup-skills` skill (skills + `AGENTS.md` Workflow/Verify/Proof).

## 5. Verification checklist (all must pass; fix the setup, never the check)

- [ ] `npm install` clean, hooks present in `.git/hooks`
- [ ] `npm run format && npm run format:check`
- [ ] `npx turbo run lint check-types test build build-storybook`
- [ ] lint rejects a `../../` import and an `<img>` without `alt` (try once, then delete)
- [ ] `PROOF=1 npm run test:e2e`: every page spec passes at both viewports with no serious/critical axe violations; look at `proof/*.png`
- [ ] `npm run dev`: every app answers on its port
- [ ] a bad commit message is rejected by commitlint; `git commit -m "chore: scaffold <name>"` passes all hooks
- [ ] `npx lefthook run pre-push` passes
- [ ] `git status --porcelain` is empty after install, build, tests, e2e and Storybook build (every generated file is either committed or ignored)
- [ ] `.nvmrc` exists at the root and `nvm use` (or `fnm use`) picks the agreed Node version; versions in `package.json` match what was agreed in step 0
- [ ] `git check-ignore .env` matches and `git check-ignore .env.example` does not
- [ ] `.worktreeinclude` and `orca.yaml` exist at the root; every `.worktreeinclude` pattern only matches gitignored files (create the env files, run `git check-ignore -v` on each)
- [ ] `orca.yaml` parses as YAML (`ruby -ryaml -e 'YAML.load_file("orca.yaml")'` or any YAML parser; `orca vm env doctor` reports a broken file as "No setup script is configured", so do not rely on it for parsing)
- [ ] the setup command succeeds on a fresh clone: `git clone . /tmp/<name>-fresh && orca vm env doctor --path /tmp/<name>-fresh --run-setup` shows `setup.run` passing ("Setup script ran and exited 0"), then delete the clone

## 6. Report

Layout diagram with apps, ports and commands; result of each checklist item with proof paths; any requirement that needed a workaround (with the reason), so this skill can be updated in `nopitown/workflow`.
