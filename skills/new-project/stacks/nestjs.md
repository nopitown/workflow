# NestJS

Generator (from the repo root; read `npx @nestjs/cli@latest new --help` first):

```sh
npx @nestjs/cli@latest new <app> --directory apps/<app> --package-manager npm --skip-git --skip-install --no-interactive --skip-skills --no-observe
```

As of Nest 12 the generator sets up ESM, Vitest (unit `*.spec.ts` and API e2e with supertest) and oxlint.

Requirements:

- Lint is ESLint + typescript-eslint (Eli Manrique's standard), not oxlint: remove oxlint and its config, use `@repo/eslint-config/node` (base + node globals, includes `noDeepRelativeImports`). `tsconfig.json` extends `@repo/typescript-config/node.json` where Nest's compiler options allow it (keep the decorator options Nest needs).
- Scripts: `dev` (`nest start --watch`), `lint` (`eslint .`), `check-types` (`tsc --noEmit`); keep `test` (Vitest) and `test:e2e` (API e2e).
- Default port in `src/main.ts` set to the app's assigned port.
- `@/*` → `./src/*` in `tsconfig` `paths`; `nest build` rewrites the aliases in its output (verified 2026-12-11: the built app starts and serves).
- One folder per domain via `nest g resource <domain>`: module, controller, service and their specs. Every controller, service, guard, pipe and util has a spec.
