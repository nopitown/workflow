# Frontend rules

Shared defaults for UI work. A rule here applies only where the project's explicit rules and established conventions are silent (see "Whose rule wins" in the `workflow` skill): a project on CSS Modules stays on CSS Modules, one that uses `useEffect` is not migrated, one with its own image pipeline keeps it. Do not add a library, tool or refactor to an existing project to satisfy this file. Repo specifics (token files, typography variant names, image dirs, breakpoints) live in that repo's `AGENTS.md`.

## Components

- **Reuse first**: existing components, variants and design tokens before new ones. In repos that use `@ui-sdk/react`, build from it first; write a component from scratch only when ui-sdk has nothing suitable, and say why.
- **One component per role, explicit variant axes**: a single `Button` (or similar) with named props such as `variant`, `size`, `shape` and the background it sits on, instead of parallel copies with their own class lists. Add a variant only when something uses it; no speculative `secondary`/`tertiary`.
- **Foundation UI is atomic and lives in `packages/ui`** (monorepos): generic, domain-free components go in `packages/ui/src/{atoms,molecules,organisms}`, even when only one app uses them today; apps import them per component (`@repo/ui/atoms/button`) and keep only domain components and page templates in their domain folders. Atoms and molecules wrap or compose ui-sdk. Each has a Vitest spec and a Storybook story next to it; `apps/storybook` collects the stories. Inside `packages/ui`, import by the package name or `./`, never `@/`. Single-app repos without a `packages/ui` use the app's shared UI folder with the same layers.
- **Storybook follows the component**: update stories when a shared component's variants or states change, and check them in `apps/storybook` (its a11y addon fails on violations).

## Styling

- Tailwind utilities for component styling. Global CSS only for base styles and shared primitives (resets, fonts, tokens, ui-sdk layers), and in monorepos those live in `packages/tailwind-config`: tokens go in its `@theme`, never in one app's CSS. App global CSS imports `@repo/tailwind-config/styles.css` first and adds only app-specific styles.
- **Text styles only through typography variants**: when a style is needed, use or add a variant; no one-off font-weight, font-size or line-height classes. Pick weights for the background they sit on (light weights can wash out on light backgrounds even when contrast passes): fix it with a variant, not per call site.

## Behavior

- **Links navigate, buttons act**: a navigation that looks like a button is still a link (`asChild`/render-as-link); an action is a `<button>`.
- Interactive controls have an accessible name and a visible focus style; touch targets are at least 44×44 px (48×48 preferred); motion respects `prefers-reduced-motion`.
- **Accessibility is checked**: `eslint-plugin-jsx-a11y` passes, and every page's e2e spec runs an axe scan with no serious or critical violations. Fix the markup; never silence the rule or exclude the element to make it pass.
- Keep interactive client components focused, and preserve behavior outside the requested change.
- **No `useEffect`**, including in custom hooks and Storybook stories. Derive values during render, run interaction work in event handlers, and use callback refs (with cleanup) or `useSyncExternalStore` when the lifecycle matches. When changing logic that an existing `useEffect` manages, migrate it. `useState` for local state where it fits.
- **Server components by default** (frameworks with React Server Components): a component becomes a client component only for state, event handlers or browser APIs, and then as a small island rendered by a server parent. When the motivation is performance, measure JS before and after and report it.
- Fixed or sticky UI must not cover content while reading on mobile.

## Images and static assets

- Prepare every static asset with the `add-asset` skill: 2x its largest rendered width, `sharp` with `lanczos3`, lossless WebP for illustrations, text and flat art, lossy WebP about 90 for photos, SVG kept for vectors. Render it without re-encoding (e.g. `next/image` with `unoptimized`) and with its real width and height.
- Content images (CMS, Markdown) go through the framework's image optimizer with real dimensions, `loading="lazy"` and `decoding="async"`, and behave the same in development and production.
- Every image reserves its space (width and height, or aspect ratio) so the layout does not shift.

## Comments

- The `workflow` skill's comments rule applies to UI code too: no comments that restate JSX or class names, no commented-out markup, and an `eslint-disable` for a jsx-a11y rule is not a fix (see Accessibility above).

## Imports

- `@/` alias for anything inside the app, workspace package names (`@repo/ui`) across packages, never `../../`.
