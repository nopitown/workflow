---
name: new-project
description: Create a new project from scratch with the owner's standard setup. Use when asked to "start/create/scaffold/bootstrap a new project, app, site, API or service", "nuevo proyecto", "crear un proyecto", "arrancar una app". Asks what is being built and which stack, then runs the official scaffolder (Turborepo, Next.js, TanStack Start, NestJS, uv + FastAPI), applies the versioned templates on top (hooks, commitlint, tests, Playwright, Storybook, Tailwind v4 + ui-sdk, CI) and finishes with setup-skills and a verified first run.
---

# New project

This repo is the owner's project starter. A new project = **official scaffolder** for each app + **thin overlays** from `templates/` (next to this file) + `setup-skills`. Overlays change only what the owner's conventions need, so scaffolder improvements keep flowing in. When a scaffolder changes and an overlay step breaks, fix the overlay here (in `nopitown/workflow`), not just in the new project.

## 1. Ask (one question at a time, options, recommended first)

Never scaffold before the owner confirms the plan.

1. **What are you building?** Skip if the request already says. Options: marketing/content site · web app with backend · API only · data/AI service · internal tool.
2. **Recommend a stack** for that type, one line of why, and ask for a preference:

   | Building | Recommend | Why |
   |---|---|---|
   | Content/marketing site | Next.js | SSG/ISR, server components, image pipeline |
   | Web app with backend | TanStack Start (or Next.js + NestJS when the API is separate/shared) | full-stack typed routes and server functions in one app |
   | API only | NestJS | modules/DI, typed, Vitest built in |
   | Data/AI service | Python (uv + FastAPI) | Python ecosystem, fast typed APIs |
   | Internal tool | TanStack Start | quick full-stack, small surface |

3. **Confirm the plan** with a small mermaid diagram of the layout, app names and ports, e.g.:

   ```mermaid
   flowchart LR
     subgraph apps
       W["apps/web: TanStack Start :3000"]
       A["apps/api: FastAPI :8000"]
     end
     subgraph packages
       T[packages/typescript-config]
       E[packages/eslint-config]
     end
     W --> T & E
     W -- HTTP --> A
   ```

Defaults unless the owner says otherwise: Turborepo monorepo (`apps/*`, `packages/*`) even for one app; npm workspaces; Node from `templates/base/.nvmrc`. Ports: web apps 3000+, Nest 4000+, Python 8000+, one per app.

## 2. Scaffold the monorepo

```sh
npx create-turbo@latest <name> -m npm --skip-install --no-git
cd <name> && git init
rm -rf apps/web apps/docs packages/ui          # example apps; keep packages/typescript-config
```

Check each scaffolder's `--help` before using it; flags below were verified on 2026-12-11.

- Replace `packages/eslint-config` with `templates/packages/eslint-config/` (ESLint + typescript-eslint, errors not warnings, blocks deep relative imports), then `npm i -D -w @repo/eslint-config @eslint/js@latest eslint@latest eslint-config-prettier@latest eslint-plugin-turbo@latest typescript-eslint@latest`.
- Copy `templates/base/` to the root: merge `package.scripts.json` into `package.json` `scripts` (then delete it); append `gitignore.append` to `.gitignore` (then delete it).
- Root dev dependencies: `npm i -D @commitlint/cli@latest @commitlint/config-conventional@latest lefthook@latest prettier@latest prettier-plugin-tailwindcss@latest typescript@<newest version typescript-eslint supports>`. Check `npm view typescript-eslint peerDependencies`: on 2026-12-11 it supports `<6.1`, so `typescript@~6.0`, while create-turbo pins TypeScript 7, which crashes ESLint. Use one TypeScript version for the whole monorepo.

## 3. Scaffold each app and apply its overlay

Run the official scaffolder into `apps/<app>`, then follow the stack's overlay exactly:

- Next.js: `templates/stacks/nextjs/OVERLAY.md`
- TanStack Start: `templates/stacks/tanstack-start/OVERLAY.md`
- NestJS: `templates/stacks/nestjs/OVERLAY.md`
- Python (uv + FastAPI): `templates/stacks/python-fastapi/OVERLAY.md`

Frontend apps also get `templates/react/` (Vitest + Testing Library, Playwright with mobile 390 / desktop 1440 projects, a sample `features/welcome` component with spec and story, ui-sdk + Tailwind v4 CSS).

For each app, add its hook commands to the root `lefthook.yml` (`eslint-<app>` with `root: apps/<app>/`, or `ruff-<app>` for Python) and remove the `APP` placeholder entry.

### Owner rules for app code

- **UI**: `@ui-sdk/react` first (import per component: `@ui-sdk/react/button`; docs ship in `node_modules/@ui-sdk/react/docs/`). Build a component from scratch only when ui-sdk has nothing suitable, and say why. Styling with Tailwind v4 utilities.
- **Organize by domain**: `src/features/<domain>/` holds that domain's components, routes/handlers, services and specs. Shared code goes to `src/shared/` or a `packages/*` package only once two domains actually need it.
- **Tests**: every backend file (service, controller/route, handler, util) has a spec (Vitest for TS, pytest for Python); every frontend component has a Vitest + Testing Library spec; reusable components get Storybook stories; every page gets a Playwright e2e spec (see `verify`).
- **Commits**: Conventional Commits, hooks never bypassed.

## 4. Install, hooks, skills

```sh
npm install                 # npm 11 may block install scripts; `prepare` still runs `lefthook install`
npx lefthook install        # only if .git/hooks has no pre-commit/commit-msg
npx playwright install chromium   # once per machine (from an app with @playwright/test)
```

Then run the `setup-skills` skill: it installs the skills and writes `AGENTS.md` `## Workflow`, `## Verify`, `## Proof`. Fill the top of `AGENTS.md` (from `templates/base/AGENTS.md`) with the project description and the layout diagram.

## 5. Verify the first run (with proof)

All must pass before the first commit; fix overlays, not checks:

```sh
npm run format && npm run format:check
npx turbo run lint check-types test build build-storybook
PROOF=1 npm run test:e2e        # proof/home-mobile.png and proof/home-desktop.png per frontend app
npm run dev                     # every app starts on its port
```

Look at the proof screenshots. Then commit through the hooks: `git add -A && git commit -m "chore: scaffold <name>"`. A hook failure is fixed and retried, never bypassed.

## 6. Report

- What was created (diagram of apps/packages, ports, commands from `## Verify`).
- Results of every check above, with proof paths.
- Anything an overlay step had to do differently from `templates/` (and the fix to upstream into `nopitown/workflow`).
