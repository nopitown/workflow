# Next.js overlay

Checked 2026-12-11 with `create-next-app` 16.5, Storybook 11. Re-check `--help` if a flag fails.

From `apps/`:

```sh
npx create-next-app@latest <app> --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --skip-install --yes --no-agent-feedback
```

Then in `apps/<app>`:

1. Copy `templates/react/` (minus `styles.head.css`); replace `APP_PORT` in `playwright.config.ts`.
2. `src/app/globals.css`: replace `@import "tailwindcss";` with the three lines in `templates/react/styles.head.css`.
3. `src/app/page.tsx`: render `<Welcome name="world" />` from `@/features/welcome/Welcome` (server component page, `Welcome` is the client island).
4. `package.json`: delete `devDependencies.typescript` (the root pins one version); set `dev` to `next dev -p <APP_PORT>`; add `check-types: next typegen && tsc --noEmit` (route types such as `LayoutProps` only exist after `next typegen`), `test: vitest run`, `test:watch: vitest`, `test:e2e: playwright test`, `playwright:install: playwright install chromium`.
5. `eslint.config.mjs`: keep `eslint-config-next`; spread `noDeepRelativeImports` from `@repo/eslint-config/base` (add `"@repo/eslint-config": "*"` to devDependencies); add `storybook-static/**`, `playwright-report/**`, `test-results/**` to `globalIgnores`.
6. Dependencies (from the repo root):

   ```sh
   npm i -w <app> @ui-sdk/react@latest @ui-sdk/core@latest
   npm i -D -w <app> tailwindcss@latest @tailwindcss/turbopack@latest vitest@latest @vitejs/plugin-react@latest jsdom@latest @testing-library/react@latest @testing-library/user-event@latest @testing-library/jest-dom@latest @playwright/test@latest
   ```

7. Storybook, from `apps/<app>`:

   ```sh
   npx create-storybook@latest --type nextjs --yes --no-dev --features docs a11y --disable-telemetry --package-manager npm --no-agent
   ```

   Then: delete `src/stories/`; replace `.storybook/main.ts` with plain package names (framework `@storybook/nextjs-vite`, same shape as the TanStack overlay); add `import '../src/app/globals.css';` to `.storybook/preview.tsx`.
