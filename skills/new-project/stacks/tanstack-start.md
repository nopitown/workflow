# TanStack Start

Generator (from `apps/`; `@tanstack/create-start` is deprecated; read `npx @tanstack/cli@latest create --help` first):

```sh
npx @tanstack/cli@latest create <app> --package-manager npm --no-git --no-install --toolchain eslint --no-examples --no-intent --non-interactive
```

Requirements:

- Remove the `pnpm` field the generator adds to `package.json` (npm workspaces), its own `typescript`, `eslint` and `prettier` pins, and `prettier.config.js` (the root owns Prettier).
- `dev`: `vite dev --port <port>`. `check-types`: `tsr generate && tsc --noEmit` (`@tanstack/router-cli` as a dev dependency; `routeTree.gen.ts` exists only after generation, and `tsc` fails without it on a fresh clone, seen 2026-12-11).
- `eslint.config.js`: spread `@tanstack/eslint-config`, then `@repo/eslint-config/react`; ignore `eslint.config.js` itself (the TanStack config type-checks files and the config is not in the tsconfig project).
- `tsconfig` already maps `@/*` and `#/*` to `src/*`, and Vite resolves them (`resolve.tsconfigPaths`); keep `@/` as the import style. `tsconfig.json` extends `@repo/typescript-config/react.json`.
- Global CSS: `src/styles.css` starts with `@import "@repo/tailwind-config/styles.css";`, linked from the root route. Depends on `@repo/ui` and `@repo/tailwind-config` (`"*"`).
- Vitest config is separate from `vite.config.ts` (the Start plugin does not run under Vitest).
- Interactive components that hold state are client islands in a server-rendered page: page specs wait for hydration before clicking.
