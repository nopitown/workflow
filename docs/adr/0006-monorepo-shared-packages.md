# Monorepos start with shared packages and a standalone Storybook app

New JS/TS projects are Turborepo monorepos (even with one app) with `packages/typescript-config` and `packages/eslint-config`, and, when there is a UI, from day one `packages/ui` (atomic foundation components on `@ui-sdk/react`, spec and CSF3 story beside each), `packages/tailwind-config` (CSS-first Tailwind v4 with the ui-sdk layer order, `@theme` tokens and `@source` for the ui package) and `apps/storybook`. Validated 2026-12-11 with Next.js 16.5 and TanStack Start apps: lint, types, tests, app builds and the Storybook build passed, and without `@source` the ui classes were missing from both apps' CSS.

## Considered Options

- Foundation UI in each app's `src/shared/ui`, moved to `packages/ui` once a second app needs it: dropped, extraction later costs more than starting shared and duplicated components drift.
- Storybook inside a web app or inside `packages/ui`: rejected, it ties stories to one framework and makes the ui package depend on Storybook's preview.
