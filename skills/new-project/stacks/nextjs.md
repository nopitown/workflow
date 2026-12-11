# Next.js

Generator (from `apps/`; read `npx create-next-app@latest --help` first):

```sh
npx create-next-app@latest <app> --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --skip-install --yes --no-agent-feedback
```

Requirements:

- Delete the app's own `typescript` devDependency (the root sets one version).
- `dev`: `next dev -p <port>`. `check-types`: `next typegen && tsc --noEmit` (route types such as `LayoutProps` exist only after `next typegen`).
- Keep `eslint-config-next`; spread `noDeepRelativeImports` from `@repo/eslint-config`; enable jsx-a11y strict rules from the plugin `eslint-config-next` registers (installing `eslint-plugin-jsx-a11y` separately can fail on its ESLint peer range); add build/test output dirs to `globalIgnores`.
- Pages are Server Components; interactive parts are small `'use client'` islands (see the workflow skill's FRONTEND.md).
- Global CSS: `src/app/globals.css` (ui-sdk layer order from the frontend layer).
- Tailwind at `@latest` with `@tailwindcss/postcss` or the integration the generator chose, upgraded to latest.
- Storybook framework: `@storybook/nextjs-vite` (`npx storybook@latest init --type nextjs ...`).
- Static images: rendered with `next/image` and `unoptimized` when the asset was already prepared by `asset:add`.
