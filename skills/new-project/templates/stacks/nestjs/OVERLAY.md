# NestJS overlay

Checked 2026-12-11 with `@nestjs/cli` 12.0. Nest 12 scaffolds ESM + Vitest (unit `*.spec.ts`, API e2e `test/*.e2e-spec.ts` with supertest) and oxlint.

From the repo root:

```sh
npx @nestjs/cli@latest new <app> --directory apps/<app> --package-manager npm --skip-git --skip-install --no-interactive --skip-skills --no-observe
```

Then in `apps/<app>`:

1. Lint with ESLint + typescript-eslint (owner standard), not oxlint: delete `.oxlintrc.json` and the `oxlint`, `oxlint-tsgolint` devDependencies; add `"@repo/eslint-config": "*"` to devDependencies; create `eslint.config.mjs`:

   ```js
   import { config } from '@repo/eslint-config/base';

   export default config;
   ```

2. `package.json` scripts: `lint: eslint .`, `check-types: tsc --noEmit`, `dev: nest start --watch`. Keep `test` (vitest) and `test:e2e` (API e2e).
3. `src/main.ts`: change the default port to the app's assigned port (e.g. `4000`) so apps never collide.
4. Organize by domain: `nest g resource <domain>` creates `src/<domain>/` with module, controller, service and their specs.
