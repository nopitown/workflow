---
name: new-project
description: Create a new project from scratch with Eli Manrique's standard setup. Use when asked to "start/create/scaffold/bootstrap a new project, app, site, API or service", "nuevo proyecto", "crear un proyecto", "arrancar una app". Asks what is being built and which stack, asks for version preferences, runs the official generators (latest unless a version was asked for; create-turbo, create-next-app, TanStack CLI, Nest CLI, uv), configures them to Eli Manrique's requirements (shared packages ui/eslint-config/tailwind-config/typescript-config, a standalone Storybook app, hooks, commitlint, Orca worktree setup, tests, Playwright, Tailwind v4 + ui-sdk, a11y, CI), runs setup-skills, and proves the first run works.
---

# New project

A new project = **official generators at `@latest`** + **configuration to the requirements below** + **`setup-skills`**. The stack and tooling below are Eli Manrique's defaults: what Eli Manrique asks for in the session wins, and the checklist adapts. The mandatory requirements in the `workflow` skill (CI, verification, screenshots, Conventional Commits, no bypassed hooks) are not optional. This skill holds no config files on purpose: they go stale. Before configuring any tool, read its current docs (installed package docs in `node_modules/<pkg>/docs` or README, `--help`, or the official site), then make the result meet the requirements. The verification checklist at the end must pass, so outdated instructions fail loudly.

```mermaid
flowchart TB
  Q[Ask: what, stack, confirm layout] --> B
  subgraph B[1. Base layer: repo root + shared packages]
    T[create-turbo] --> P[packages: typescript-config, eslint-config] --> H[lefthook + commitlint] --> L[Prettier] --> C[CI]
  end
  B --> S
  subgraph S[2. Stack layer: per app]
    N[Next.js] & TS[TanStack Start] & NE[NestJS] & PY[uv + FastAPI]
  end
  S --> F
  subgraph F[3. Frontend layer: when there is a UI app]
    TC[packages/tailwind-config] --> UI[packages/ui: atoms, molecules, organisms on ui-sdk] --> SB[apps/storybook] --> PW[per app: Vitest, Playwright + axe]
  end
  F --> SK[setup-skills] --> V[Verification checklist]
```

## 0. Ask (one question at a time, options, recommended first)

Never scaffold before Eli Manrique confirms.

**Where it runs.** Before asking, check the current folder: `git rev-parse --is-inside-work-tree`, `git log --oneline -1`, `ls -A`, and whether `.agents/skills/` and `skills-lock.json` exist.

- Empty folder or a new `<name>` folder: scaffold as in the base layer.
- **Already a git repo, with commits and/or the skills installed** (e.g. Eli Manrique created the repo and ran `npx skills add` first): continue **in place**, and record `git rev-parse HEAD` as `<before>` for the checklist. Never run `git init` again, never delete or rewrite existing history, and never overwrite existing files (`AGENTS.md`, `CLAUDE.md`, `.gitignore`, `README.md`, skill folders). Generators that refuse a non-empty folder (create-turbo did, seen 2026-12-11: "has 4 conflicting files") run in a temp folder and are copied in without overwriting:

  ```sh
  tmp=$(mktemp -d) && npx create-turbo@latest "$tmp/<name>" -m npm --skip-install --no-git
  rsync -a --ignore-existing "$tmp/<name>/" ./ && rm -rf "$tmp"
  ```

  Then merge what the generator wanted in files that already existed (`.gitignore` entries, `AGENTS.md` content) by hand, and set the root `package.json` `name` to the project name. When the skills are already installed, `setup-skills` (step 4) skips reinstalling them and only refreshes from the source they came from.
- A folder with unrelated, non-empty content that is not a git repo: stop and ask.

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
4. **Confirm the plan** with a mermaid diagram of `apps/*` and `packages/*`, each app's stack, port, and the versions agreed in step 3, and which packages each app uses. For a project with a UI it looks like:

   ```mermaid
   flowchart LR
     subgraph apps
       web[web: Next.js :3000]
       app[app: TanStack Start :3001]
       sb[storybook :6006]
     end
     subgraph packages
       ui["ui: atoms, molecules, organisms"]
       tw[tailwind-config]
       es[eslint-config]
       ts[typescript-config]
     end
     web & app --> ui & tw
     sb --> ui & tw
     ui --> tw
     apps -.-> es & ts
     ui -.-> es & ts
   ```

Defaults unless Eli Manrique says otherwise: Turborepo monorepo even for one app, npm workspaces, current Node LTS in `.nvmrc`, frameworks and tools at their latest version. Ports: web 3000+, Nest 4000+, Python 8000+, unique per app (parallel e2e runs must never reuse another app's server).

## 1. Base layer (repo root)

```sh
npx create-turbo@latest <name> -m npm --skip-install --no-git
cd <name> && git init             # only for a new folder; in an existing repo see "Where it runs" (step 0)
```

Remove the example apps (`apps/web`, `apps/docs`) and the example `packages/ui` (it is rebuilt in the frontend layer); rewrite `packages/typescript-config` and `packages/eslint-config` to the requirements below. Root dev dependencies: `npm i -D lefthook@latest @commitlint/cli@latest @commitlint/config-conventional@latest prettier@latest prettier-plugin-tailwindcss@latest`.

Requirements:

- **TypeScript**: one version for the whole monorepo, the newest that `typescript-eslint` supports (`npm view typescript-eslint peerDependencies`). create-turbo may pin a newer major that crashes ESLint (seen 2026-12-11: TS 7 vs typescript-eslint `<6.1`). Apps do not pin their own.
- **`packages/typescript-config`** (`@repo/typescript-config`): `base.json` (strict, `noUncheckedIndexedAccess`), `react.json` (bundler resolution, `jsx: react-jsx`, `noEmit`) for Vite apps and React packages, `nextjs.json`, `node.json` (NestJS, scripts). Listed in `exports`. Every app and package `extends` one and keeps only its own `paths` (`@/*`) and `include`.
- **`packages/eslint-config`** (`@repo/eslint-config`), flat config, exported variants:
  - `base`: ESLint + `typescript-eslint` recommended, `eslint-config-prettier`, global ignores for every build/test output dir (`dist`, `.output`, `.next`, `storybook-static`, `playwright-report`, `test-results`, `coverage`, generated route files, `next-env.d.ts`), and a `noDeepRelativeImports` block: `no-restricted-imports` with pattern `../../*` and a message pointing to the `@/` alias or a workspace package. Plus an exported `commentRules` block enforcing the comments rule (ADR 0011): `@eslint-community/eslint-plugin-eslint-comments` recommended with `require-description` (an `eslint-disable` needs a `-- reason`); `linterOptions.reportUnusedDisableDirectives: "error"`; `@typescript-eslint/ban-ts-comment` with `{"ts-ignore": true, "ts-expect-error": "allow-with-description", minimumDescriptionLength: 10}`; `eslint-plugin-sonarjs` registered for `sonarjs/no-commented-code` only (seen 2026-12-11: eslint-comments 4.8 and sonarjs 4.2 both accept ESLint 10, and the rules flag commented-out code without flagging a plain "why" comment). No rule downgraded to warnings (create-turbo's version uses a Babel parser and `only-warn`; replace both).
  - `react`: base + browser globals + `eslint-plugin-react-hooks` recommended + `eslint-plugin-jsx-a11y` **strict**.
  - `next`: `eslint-config-next` (core-web-vitals + typescript) + jsx-a11y strict **rules only** (Next already registers the jsx-a11y plugin; registering it twice fails) + `noDeepRelativeImports` + `commentRules` + prettier.
  - `node` for NestJS when there is a Nest app: base + node globals.
  - Every app and package's `eslint.config.*` extends one variant; framework configs (e.g. `@tanstack/eslint-config`) are spread before it. `eslint-plugin-jsx-a11y` 6.10 declares ESLint `<=9` as its peer: with ESLint 10, add a root `package.json` `overrides` entry `{"eslint-plugin-jsx-a11y": {"eslint": "^10"}}` so npm installs one shared copy (seen 2026-12-11). Drop the override once jsx-a11y supports the installed ESLint.
- **Prettier** at the root with `prettier-plugin-tailwindcss`; `.prettierignore` covers build output, caches, `proof/`, `test-results/`, `playwright-report/`, `storybook-static/`, generated route files, `next-env.d.ts`, Python caches.
- **Root scripts**: `dev`, `build`, `lint`, `check-types`, `test`, `test:e2e` through `turbo run`; `format` / `format:check` with Prettier; `prepare: lefthook install`.
- **turbo.json** tasks: `build` (outputs for each framework's build dir: `.next/**` minus caches, `dist/**`, `.output/**`, `storybook-static/**`), `lint`, `check-types`, `test`, `test:e2e` (no cache), `dev` (persistent, no cache). Storybook builds through `apps/storybook`'s own `build`.
- **lefthook** (read `npx lefthook --help` and its docs):
  - pre-commit, parallel: Prettier `--write` on staged files; one ESLint `--fix` command per JS/TS app with `root: apps/<app>/` and a JS/TS glob; one `ruff check --fix` + `ruff format` per Python app; all with `stage_fixed: true`.
  - commit-msg: `commitlint --edit {1}`.
  - pre-push: `turbo run check-types` on everything, and tests for the affected packages only (`turbo run test --affected`, with the default remote branch as the base; read the current docs). It runs the **full** `turbo run test` instead when the base ref does not resolve (turbo errors on a missing base, e.g. before the first push; seen 2026-12-15) or when the selection is empty while the push changes code or data. CI runs the full suite on the PR.
  - Hooks are never bypassed; a failure is fixed and the commit retried.
- **commitlint**: extends `@commitlint/config-conventional`.
- **CI** (mandatory; GitHub Actions unless Eli Manrique names another provider). Runs on every `pull_request` and on pushes to the default branch, and runs the full suite, never an affected subset:
  - Node from `.nvmrc`, npm cache, `npm ci`; `astral-sh/setup-uv` when there is a Python app.
  - Independent jobs in parallel: static checks (`format:check`, `turbo run lint check-types`), tests and build (`turbo run test build`, includes the Storybook build), e2e when there is a UI (`playwright install --with-deps chromium`, `test:e2e`), and commitlint over the PR's commits (needs full history: `fetch-depth: 0`).
  - On failure, upload the test report and Playwright's `test-results/` (traces, screenshots, videos) as artifacts.
  - Cancel superseded runs of the same PR with a `concurrency` group.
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
        uv sync --locked --directory apps/<python-app>   # only with a Python app; Python-only repo: just `uv sync --locked`
    defaultTabs:
      - title: Dev Server
        command: npm run dev   # turbo dev through the root script; Python-only: uv run ...
    ```

    `scripts.setup` installs dependencies with the detected package manager and stacks, from the lockfile, never `npm install`. Add one-time needs only when a fresh worktree lacks them, e.g. `npx playwright install chromium` (it skips browsers already in the shared cache, so it is cheap to keep). Default to installing in setup. `worktree.sharedDirectories: [node_modules]` (share one `node_modules` across worktrees) is an option only on request: it breaks when branches have different dependencies, and only gitignored directories can be shared.
- **AGENTS.md** top section: what the project is, the layout diagram, the domain-organization rule, for frontend apps a pointer to the workflow skill's FRONTEND.md plus the repo specifics it needs (token file, typography variants, image dir, breakpoints), how to run tasks for one app (`npx turbo run <task> --filter=<app>`). `CLAUDE.md` contains `@AGENTS.md`. `setup-skills` adds the managed sections.

## 2. Stack layer (each app in `apps/<app>`)

Run the generator, then meet the stack's requirements: [stacks/nextjs.md](stacks/nextjs.md) · [stacks/tanstack-start.md](stacks/tanstack-start.md) · [stacks/nestjs.md](stacks/nestjs.md) · [stacks/python-fastapi.md](stacks/python-fastapi.md).

Requirements for every app:

- Scripts `dev` (on its assigned port), `build`, `lint`, `check-types`, `test`; frontend apps also `test:e2e` and `playwright:install`.
- **`@/` alias** → `./src/*` (tsconfig `paths`), mirrored in every tool that resolves imports: bundler, Vitest (`resolve.tsconfigPaths`), Nest build. Shared packages are imported by workspace name (`@repo/ui/atoms/button`), never by path. No `../../` imports (lint enforces). `@/` is for apps only: inside a package it would resolve to the consuming app's `src`.
- **Domain folders**: `src/features/<domain>/` (frontend) or `src/<domain>/` (backend), specs next to the code. `src/shared/` only for app code two domains already use; foundation UI always goes in `packages/ui`.
- A first example in a domain folder (component or endpoint) with its spec, so every tool has something real to run.
- **`.env.example`** in each app listing every environment variable the app reads (grep the code and configs: `process.env.*`, `import.meta.env.*`, `os.environ`, settings classes), names only with a short comment, no values. Real `.env*` files stay ignored.

## 3. Frontend layer (when the project has a UI app)

From day one, even with a single web app: `packages/tailwind-config`, `packages/ui` and `apps/storybook`. Backend-only projects skip this layer.

Requirements:

- **Tailwind CSS v4** at `@latest` in each app, set up per the framework's official Tailwind guide (generators usually do this; upgrade to latest).
- **`packages/tailwind-config`** (`@repo/tailwind-config`): a CSS package, no `tailwind.config.js` (v4 is CSS-first; add one only if the current docs require it). `package.json` exports one stylesheet (e.g. `./styles.css`) and depends on `tailwindcss` and `@ui-sdk/core`. The stylesheet holds, in this order: the ui-sdk/Tailwind imports (below), `@source "../ui/src"` so every app generates the classes `packages/ui` uses (the path is relative to the stylesheet; without it the classes were missing from both apps' CSS, seen 2026-12-11), `@theme` design tokens, and `@layer base` styles. Each app's and `apps/storybook`'s global CSS starts with `@import "@repo/tailwind-config/styles.css";` and adds only app-specific styles.
- **`@ui-sdk/react` + `@ui-sdk/core`** at `@latest`. Read `node_modules/@ui-sdk/react/docs/installation.md` and `styling-and-animation.md`. With Tailwind, the shared stylesheet imports `@ui-sdk/core/layer.css`, then `tailwindcss`, then `@ui-sdk/core/web.css` in `layer(components)` (as of 0.1.0-beta.25; re-check `installation.md`). Components import per entry (`@ui-sdk/react/button`). Build from ui-sdk first; from scratch only when it has nothing suitable, and say why.
- **`packages/ui`** (`@repo/ui`): every foundation (generic, domain-free) component, in `src/{atoms,molecules,organisms}`; atoms and molecules wrap or compose `@ui-sdk/react` (a dependency of the package, with `react` as a peer). Each component file has its Vitest spec and its Storybook story next to it (`button.tsx`, `button.test.tsx`, `button.stories.tsx`). Apps keep only domain components in their domain folders.
  - Source package, no build step: `exports` maps one wildcard per layer to the source (`"./atoms/*": "./src/atoms/*.tsx"`, same for molecules and organisms), so apps import per component: `import { Button } from "@repo/ui/atoms/button"`. Next.js 16 and Vite consumed it without `transpilePackages` (seen 2026-12-11).
  - Inside the package, import siblings by the package's own name (`@repo/ui/atoms/button`) or `./`; never `@/`.
  - Components that hold state or handlers start with `"use client"` (ui-sdk's own entries already do).
  - Scripts `lint`, `check-types`, `test` (Vitest + Testing Library, below); extends `@repo/typescript-config/react.json` and `@repo/eslint-config/react`.
  - Stories use CSF3 (`Meta` / `StoryObj` types from `@storybook/react-vite`, a dev dependency of the package). CSF factories would make the package import `apps/storybook`'s preview, a dependency in the wrong direction.
- **Vitest + Testing Library**: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` at `@latest`; a Vitest config separate from the app's bundler config (framework plugins such as TanStack Start's break under Vitest) with the React plugin, jsdom, a setup file that loads `@testing-library/jest-dom/vitest` and cleans up after each test, `resolve.tsconfigPaths`, include `src/**/*.test.{ts,tsx}`.
- **Playwright** (`@playwright/test@latest` as a dev dependency; read `npm init playwright@latest -- --help` and the config docs): test dir `e2e/`; Chromium only; projects `mobile` (390×844, `isMobile`, `hasTouch`) and `desktop` (1440×900); `fullyParallel`; `forbidOnly` and retries on CI; trace, screenshot and video kept on failure; `webServer` running the app's `dev` on its port with `reuseExistingServer: true`; `playwright:install` script installs Chromium only (`--with-deps` only on CI).
- **Page specs**: one per page. Wait for hydration before interacting with server-rendered pages (`waitUntil: 'networkidle'` or an equivalent ready signal; seen 2026-12-11: clicks on mobile were lost without it). Each spec runs an `@axe-core/playwright` scan and fails on `serious` or `critical` violations. Proof screenshots come from the specs (`PROOF=1` writes `proof/<page>-<project>.png`).
- **Accessibility lint**: `eslint-plugin-jsx-a11y` **strict** rules (new code has no legacy to migrate, so strict costs nothing and catches more). If the framework config already registers the plugin (Next.js does), enable the strict rule set from that registered plugin instead of installing a second copy (its ESLint peer range may block install).
- **`apps/storybook`**: Storybook as its own app, never inside a web app or `packages/ui`. Create `apps/storybook/package.json` with the package name **`storybook-app`**, never `storybook`: a workspace named `storybook` is linked as `node_modules/storybook` and shadows the Storybook CLI package (seen 2026-12-11). It depends on `@repo/ui`, `@repo/tailwind-config`, `react`, `react-dom`; dev: `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss`), then from that folder `npx storybook@latest init --type react --builder vite --features docs a11y --yes --no-dev --no-agent` (read `--help`). Then:
  - Delete the generated demo `stories/`; convert the generated `.storybook/main.js` / `preview.jsx` to TypeScript.
  - `main.ts`: `stories` globs `../../../packages/ui/src/**/*.stories.@(ts|tsx)` (and any other package with stories); framework `@storybook/react-vite` and addons by plain package name (the generated `getAbsolutePath` broke preset resolution in an npm monorepo, seen 2026-12-11).
  - `vite.config.ts` with the React and Tailwind plugins; `src/styles.css` imports `@repo/tailwind-config/styles.css`; the preview imports it and sets the a11y addon to fail on violations (`a11y: { test: "error" }`).
  - Scripts: `dev` (`storybook dev -p 6006 --no-open`), `build` (`storybook build`), `lint`, `check-types`; `tsconfig` extends `react.json` and includes `.storybook/` and `src/`. Turbo runs it with every other app (`dev`, `build`), and CI builds it.
- ESLint ignores every build/test output dir through `@repo/eslint-config`'s `base` ignores (re-check after `storybook init`: it may rewrite the ESLint config).
- **Assets**: an `asset:add` script that meets the `add-asset` skill's requirements, with `sharp` as a dev dependency.

## 4. Install, hooks, skills

```sh
npm install                       # the ONE install after scaffolding; npm 11+ may block install scripts, `prepare` still runs lefthook install
git add package-lock.json         # commit this lockfile with the scaffold
npm ci                            # from here on: must leave `git status --porcelain` empty
npx lefthook install              # if .git/hooks lacks pre-commit, commit-msg, pre-push
npm run playwright:install -w <app>
```

**Lockfile rule** (ADR 0010): the lockfile the generators leave behind is not final (npm rewrote it on the next install, e.g. adding `"peer": true`, seen 2026-12-11). Run `npm install` exactly once after the last scaffolding step, commit that `package-lock.json`, and use `npm ci` everywhere else: the checklist, CI, `orca.yaml` setup, fresh clones. `npm install <pkg>` runs again only when a dependency is added or changed, and its lockfile change is committed with it. Other package managers: `pnpm install --frozen-lockfile`, `bun install --frozen-lockfile`, `yarn install --immutable`, `uv sync --locked`.

**Never delete a lockfile** (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, `uv.lock`) or `node_modules` plus the lockfile to make an install pass. An `ERESOLVE`, a peer conflict or an `npm ci` mismatch has a cause (a version pin, a missing `overrides` entry, a workspace name, a dependency added without `npm install`): read the error, fix that cause, and re-run. The lockfile is only regenerated by the one `npm install` above or by `npm install <pkg>` when a dependency changes.

Run the `setup-skills` skill in Apply mode (skills into `.agents/skills/` with the `.claude/skills` symlink, + `AGENTS.md` Workflow/Verify/Proof). If the skills were already installed before `new-project` ran, it refreshes them from their recorded source instead of reinstalling.

## 5. Verification checklist (all must pass; fix the setup, never the check)

**Run every line for real, now, in this project.** A nested or earlier run does not count, and neither does reasoning that it "should" pass (seen 2026-12-11: an agent reported "all passed" without running the checks; two of them failed). For each line:

- Run its command(s) as written. Never append `|| true`, `; true`, `| tail` without `set -o pipefail`, or anything else that hides a failure.
- Never send a checklist command's output to `/dev/null` (`>/dev/null`, `2>/dev/null`, `&>/dev/null`). Keep it, e.g. `cmd > /tmp/<name>-<line>.log 2>&1; echo "exit $?"; tail -20 /tmp/<name>-<line>.log`, so the report can quote it.
- Record the exit code and an excerpt: the last relevant lines of output, or the failing lines.
- A failing line is fixed in the setup and the whole line re-run; it is never skipped, softened or marked "expected".
- A line that cannot run (missing tool, no network) is reported as **not run** with the reason, never as passed. A line that does not apply to this project (no TanStack app, a new folder rather than an existing repo) is reported as **not applicable** with the reason. Never replace a line's command with a different check and report that one instead.

- [ ] `npm ci` exits 0 and `git status --porcelain` is empty right after it (the committed lockfile is final); hooks present in `.git/hooks`
- [ ] `npm run format && npm run format:check`
- [ ] `npx turbo run lint check-types test build`: covers every app, `packages/ui` (lint, types, specs) and `apps/storybook` (its `build` is the Storybook build)
- [ ] each web app's built CSS contains a class used only in `packages/ui` (proves `@source`); `storybook-static/index.json` lists the `packages/ui` stories
- [ ] lint rejects a `../../` import and an `<img>` without `alt` in every web app and in `packages/ui` (try once, then delete)
- [ ] lint rejects comment workarounds in every web app and in `packages/ui`: `npx eslint <scratch-file>.ts` exits 1 on a bare `// @ts-ignore`, an `// eslint-disable-next-line` without `-- reason`, and an unused disable directive (try once, then delete)
- [ ] `PROOF=1 npm run test:e2e`: every page spec passes at both viewports with no serious/critical axe violations; look at `proof/*.png`
- [ ] `npm run dev`: every app answers on its port
- [ ] a bad commit message is rejected by commitlint; `git commit -m "chore: scaffold <name>"` passes all hooks
- [ ] `npx lefthook run pre-push` passes, and with no remote yet its output shows the full test suite ran (the missing-base fallback)
- [ ] CI config exists and parses as YAML; it triggers on `pull_request`; reading it, every root check above (`format:check`, lint, check-types, test, build, `test:e2e` when there is a UI) plus commitlint is run by some job, with no `--affected` and no `continue-on-error`. Its first run on the provider happens after the first push: report that part as **not run**
- [ ] `git status --porcelain` is empty after install, build, tests, e2e and Storybook build (every generated file is either committed or ignored)
- [ ] TanStack Start apps (regression, 2026-12-11): `npx turbo run check-types --filter=<app> --force`, then `npx turbo run build --filter=<app> --force`, then `npx turbo run build check-types --force` each leave `git status --porcelain` empty, and `grep -c 'interface Register' apps/<app>/src/routeTree.gen.ts` prints 1
- [ ] `.nvmrc` exists at the root and `nvm use` (or `fnm use`) picks the agreed Node version; versions in `package.json` match what was agreed in step 0
- [ ] skills live only in `.agents/skills/`; `.claude/skills` is a committed symlink to `../.agents/skills` (`git ls-files -s .claude/skills` shows mode `120000`); there is no `.grok/skills/`
- [ ] when run inside an existing repo (regression, 2026-12-11), with `<before>` the `git rev-parse HEAD` recorded in step 0: `git merge-base --is-ancestor <before> HEAD` exits 0 (history kept), `git diff --diff-filter=D --name-only <before> HEAD` prints nothing (no earlier file deleted), and `git diff <before> HEAD -- AGENTS.md CLAUDE.md README.md .gitignore` shows only additions you made on purpose. In a new folder this line is **not applicable** (no earlier commits)
- [ ] the lockfile was never deleted (regression, 2026-12-11): `git log --diff-filter=D --oneline -- package-lock.json` prints nothing and `git ls-files package-lock.json` prints the file
- [ ] no workspace shadows a dependency (regression, 2026-12-11): `ls -l node_modules/storybook` is not a link into `apps/`, and no workspace `name` equals a package it or another workspace depends on
- [ ] `git check-ignore .env` matches and `git check-ignore .env.example` does not
- [ ] `.worktreeinclude` and `orca.yaml` exist at the root; every `.worktreeinclude` pattern only matches gitignored files (create the env files, run `git check-ignore -v` on each)
- [ ] `orca.yaml` parses as YAML (`ruby -ryaml -e 'YAML.load_file("orca.yaml")'` or any YAML parser; `orca vm env doctor` reports a broken file as "No setup script is configured", so do not rely on it for parsing)
- [ ] the setup command succeeds on a fresh clone: `git clone . /tmp/<name>-fresh && orca vm env doctor --path /tmp/<name>-fresh --run-setup` shows `setup.run` passing ("Setup script ran and exited 0"), then delete the clone

## 6. Report

- Layout diagram with apps, ports and commands.
- **A table with one row per checklist line**: the command actually run, its exit code, and a short output excerpt (or the proof path). Every row has a real exit code, or says **not run** or **not applicable** with the reason; a dash, a blank or a substituted check in place of the exit code is not allowed. "Passed", "all green" or a checkmark without that evidence is not allowed.
- What still needs the remote: the first CI run, and marking its jobs as required in branch protection (suggest it; do not change repository settings without asking).
- Any requirement that needed a workaround (with the reason), so this skill can be updated in `nopitown/workflow`.
