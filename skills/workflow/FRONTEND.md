# Frontend rules

Apply to every UI change. Repo specifics (token files, typography variant names, image dirs, breakpoints) live in that repo's `AGENTS.md`; these rules are the same everywhere.

## Components

- **Reuse first**: existing components, variants and design tokens before new ones. In repos that use `@ui-sdk/react`, build from it first; write a component from scratch only when ui-sdk has nothing suitable, and say why.
- **One component per role, explicit variant axes**: a single `Button` (or similar) with named props such as `variant`, `size`, `shape` and the background it sits on, instead of parallel copies with their own class lists. Add a variant only when something uses it; no speculative `secondary`/`tertiary`.
- **Foundation UI is atomic**: generic, domain-free components live in `atoms/`, `molecules/`, `organisms/` (in the app's shared UI folder, or `packages/ui` once two apps use them). Atoms and molecules wrap or compose ui-sdk. Each has a Vitest spec and a Storybook story. Page templates and domain components stay in their domain folder.
- **Storybook follows the component**: update stories when a shared component's variants or states change.

## Styling

- Tailwind utilities for component styling. Global CSS only for base styles and shared primitives (resets, fonts, tokens, ui-sdk layers).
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

## Imports

- `@/` alias for anything inside the app, workspace package names (`@repo/ui`) across packages, never `../../`.
