# TanStack Start

Generator (from `apps/`; `@tanstack/create-start` is deprecated; read `npx @tanstack/cli@latest create --help` first):

```sh
npx @tanstack/cli@latest create <app> --package-manager npm --no-git --no-install --toolchain eslint --no-examples --no-intent --non-interactive
```

Requirements:

- Remove the `pnpm` field the generator adds to `package.json` (npm workspaces), its own `typescript`, `eslint` and `prettier` pins, and `prettier.config.js` (the root owns Prettier).
- `dev`: `vite dev --port <port>`. `check-types`: `tsc --noEmit`.
- **`src/routeTree.gen.ts` has exactly one generator: the Start Vite plugin** (`vite dev` / `vite build`). Never run `tsr generate` or add `@tanstack/router-cli`: it writes the file without Start's `declare module '@tanstack/react-start' { interface Register ... }` footer, so it and `vite build` keep rewriting each other and `git status` goes dirty (seen 2026-12-11 with `@tanstack/react-start` 1.170). Requirements:
  - Commit `routeTree.gen.ts` as `vite build` writes it (keep it out of `.gitignore`; it stays in `.prettierignore` and the ESLint ignores because it is generated).
  - The app's own `turbo.json` makes the type check wait for the build, so the tree is regenerated once before `tsc` reads it, also when only `check-types` runs (pre-push) or a route was added without `vite dev`:

    ```json
    { "extends": ["//"], "tasks": { "check-types": { "dependsOn": ["^check-types", "build"] } } }
    ```

  - Verified 2026-12-11 in a scratch monorepo: `turbo run check-types`, `turbo run build`, both in parallel, a new route followed by `check-types` alone, and `npm ci` + `check-types` on a fresh clone all left `git status --porcelain` empty.
- `eslint.config.js`: spread `@tanstack/eslint-config`, then `@repo/eslint-config/react`; ignore `eslint.config.js` itself (the TanStack config type-checks files and the config is not in the tsconfig project).
- `tsconfig` already maps `@/*` and `#/*` to `src/*`, and Vite resolves them (`resolve.tsconfigPaths`); keep `@/` as the import style. `tsconfig.json` extends `@repo/typescript-config/react.json`.
- Global CSS: `src/styles.css` starts with `@import "@repo/tailwind-config/styles.css";`, linked from the root route. Depends on `@repo/ui` and `@repo/tailwind-config` (`"*"`).
- Vitest config is separate from `vite.config.ts` (the Start plugin does not run under Vitest).
- Interactive components that hold state are client islands in a server-rendered page: page specs wait for hydration before clicking.
