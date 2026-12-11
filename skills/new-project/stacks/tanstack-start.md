# TanStack Start

Generator (from `apps/`; `@tanstack/create-start` is deprecated; read `npx @tanstack/cli@latest create --help` first):

```sh
npx @tanstack/cli@latest create <app> --package-manager npm --no-git --no-install --toolchain eslint --no-examples --no-intent --non-interactive
```

Requirements:

- Remove the `pnpm` field the generator adds to `package.json` (npm workspaces).
- `dev`: `vite dev --port <port>`. `check-types`: `tsc --noEmit`.
- Keep `@tanstack/eslint-config`; spread `noDeepRelativeImports` from `@repo/eslint-config` and `eslint-plugin-jsx-a11y`'s strict flat config; add build/test output dirs to ignores.
- `tsconfig` already maps `@/*` and `#/*` to `src/*`, and Vite resolves them (`resolve.tsconfigPaths`); keep `@/` as the import style. Include `.storybook/` in `tsconfig`.
- Global CSS: `src/styles.css` (ui-sdk layer order from the frontend layer), linked from the root route.
- Vitest config is separate from `vite.config.ts` (the Start plugin does not run under Vitest).
- Storybook framework: `@storybook/tanstack-react` (`npx storybook@latest init --type tanstack_react ...`).
- Interactive components that hold state are client islands in a server-rendered page: page specs wait for hydration before clicking.
