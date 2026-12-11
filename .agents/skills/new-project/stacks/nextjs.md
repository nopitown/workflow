# Next.js

Generator (from `apps/`; read `npx create-next-app@latest --help` first):

```sh
npx create-next-app@latest <app> --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --skip-install --yes --no-agent-feedback
```

Requirements:

- Delete the app's own `typescript` devDependency (the root sets one version).
- `dev`: `next dev -p <port>`. `check-types`: `next typegen && tsc --noEmit` (route types such as `LayoutProps` exist only after `next typegen`).
- `eslint.config.mjs` exports `@repo/eslint-config/next` (it wraps `eslint-config-next` with jsx-a11y strict rules, `noDeepRelativeImports` and the shared ignores); remove the app's own `eslint` and `eslint-config-next` pins in favor of the shared package's.
- `tsconfig.json` extends `@repo/typescript-config/nextjs.json` and keeps `paths`, `include` and `incremental`.
- Pages are Server Components; interactive parts are small `'use client'` islands (see the workflow skill's FRONTEND.md).
- Global CSS: `src/app/globals.css` starts with `@import "@repo/tailwind-config/styles.css";` and replaces the generator's theme variables. Depends on `@repo/ui` and `@repo/tailwind-config` (`"*"`).
- Tailwind at `@latest` with `@tailwindcss/postcss` or the integration the generator chose, upgraded to latest.
- Static images: rendered with `next/image` and `unoptimized` when the asset was already prepared by `asset:add`.
