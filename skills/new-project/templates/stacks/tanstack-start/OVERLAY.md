# TanStack Start overlay

Checked 2026-12-11 with `@tanstack/cli` 0.72, `@tanstack/react-start` 1.170, Storybook 11. Re-check `--help` if a flag fails.

From `apps/`:

```sh
npx @tanstack/cli@latest create <app> --package-manager npm --no-git --no-install --toolchain eslint --no-examples --no-intent --non-interactive
```

(`@tanstack/create-start` is deprecated in favour of `@tanstack/cli create`.)

Then in `apps/<app>`:

1. Copy `templates/react/` (minus `styles.head.css`); replace `APP_PORT` in `playwright.config.ts`.
2. `src/styles.css`: replace `@import "tailwindcss";` with the three lines in `templates/react/styles.head.css`.
3. `src/routes/index.tsx`: render `<Welcome name="world" />` from `@/features/welcome/Welcome`.
4. `package.json`: delete the `pnpm` field; set `dev` to `vite dev --port <APP_PORT>`; add scripts `check-types: tsc --noEmit`, `test: vitest run`, `test:watch: vitest`, `test:e2e: playwright test`, `playwright:install: playwright install chromium`.
5. `eslint.config.js`: keep `@tanstack/eslint-config`; spread `noDeepRelativeImports` from `@repo/eslint-config/base` (add `"@repo/eslint-config": "*"` to devDependencies); add ignores `dist/**`, `.output/**`, `storybook-static/**`, `playwright-report/**`, `test-results/**`.
6. `tsconfig.json`: add `.storybook/**/*.ts` and `.storybook/**/*.tsx` to `include`.
7. Dependencies (from the repo root):

   ```sh
   npm i -w <app> @ui-sdk/react@latest @ui-sdk/core@latest tailwindcss@latest @tailwindcss/vite@latest
   npm i -D -w <app> vitest@latest jsdom@latest @testing-library/react@latest @testing-library/user-event@latest @testing-library/jest-dom@latest @playwright/test@latest
   ```

8. Storybook, from `apps/<app>`:

   ```sh
   npx create-storybook@latest --type tanstack_react --yes --no-dev --features docs a11y --disable-telemetry --package-manager npm --no-agent
   ```

   Then: delete `src/stories/` (demo); replace `.storybook/main.ts` with plain package names (the generated `getAbsolutePath` breaks preset resolution in an npm monorepo):

   ```ts
   import { defineMain } from '@storybook/tanstack-react/node';

   export default defineMain({
     stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
     addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
     framework: '@storybook/tanstack-react',
   });
   ```

   and add `import '../src/styles.css';` to `.storybook/preview.tsx`.
