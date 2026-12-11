---
name: verify
description: Testing and verification policy for any code change. Use when implementing a feature, fixing a bug, changing UI, or before claiming work is done, fixed, passing or ready ("verify", "test this", "is it done?", "make sure it works"). Behavior change means a failing test first; visual change or page means a Playwright e2e spec at 390px and 1440px, with proof screenshots from the same run; map the regression impact of changed symbols to pages and tests and run the affected specs; always run the repo's AGENTS.md Verify commands and report what was not verified.
---

# Verify

Repo facts (commands, viewports, screenshot scripts) live in the repo's `AGENTS.md` under `## Verify` and `## Proof`. Read them first. If they are missing, run the `setup-skills` skill, or say so and use the closest commands you can confirm exist (`package.json` scripts, Makefile, CI workflow).

## 1. Classify the change

- **Behavior change** (logic, data, API, state, bug fix): go to 2.
- **Visual change or web page added/changed/removed** (layout, styles, copy, components, routes): go to 3.
- **Both**: do 2 and 3.
- **Every change**: then do 4 (regression impact) and 5 (Verify commands).
- **No behavior or visual effect** (refactor, docs, config): still do 4 and 5, and say why no new test was added.

## 2. Behavior change: test first

1. Write a test that captures the expected behavior, using the repo's existing test runner and conventions.
2. Run it and watch it fail for the right reason. A test that passes before the change proves nothing; fix the test.
3. Make the smallest change that makes it pass.
4. Re-run the test, then the full test command from `## Verify`.

For a bug fix, the failing test reproduces the bug. Do not skip the failing step because the fix is "obvious".

### Spec coverage (every file you add or change)

- **Backend**: every service, controller/route, handler and util file has a spec next to it or in the mirrored test folder. TypeScript: Vitest (`*.spec.ts` / `*.test.ts`). Python: pytest (`tests/<domain>/test_<module>.py`).
- **Frontend components**: every component has a Vitest spec with Testing Library (`Component.test.tsx`): renders, key states, interactions, accessible names. Query by role/label/text, not by class or test id when a role exists.
- **Storybook**: stories for reusable/shared UI components and their visual states (variants, empty, loading, error, long content). Not for one-off page sections. Update stories when a shared component's variants or states change.
- Touching a file that has no spec: add one for the behavior you touch.

## 3. Web pages and visual changes: Playwright e2e

Playwright is the only browser tool for web testing: no other browser automation, no ad-hoc browser tools. It runs from the repo's local install (`## Verify` commands), never a fresh `npx` download.

### Every page added or changed has an e2e spec

- **Added page**: create its spec in the repo's e2e dir (default `e2e/<page>.spec.ts`).
- **Changed page**: update its spec when behavior or content changes; create it if missing.
- **Removed page**: delete its spec.
- For behavior on a page, write or update the spec first and watch it fail (as in 2).

Each spec covers, in both viewport projects (mobile 390, desktop 1440):

- the page renders (status ok, main heading or landmark visible, no console errors if the repo checks them);
- key content and navigation (primary links and where they lead);
- main interactions (forms, menus, toggles, dialogs), including the mobile variant when it differs (e.g. hamburger menu);
- user-facing locators (`getByRole`, `getByLabel`, `getByText`), no fixed sleeps.
- an `@axe-core/playwright` scan of the page that fails on `serious` or `critical` violations;
- for server-rendered pages, waiting for hydration before interacting (clicks before hydration are lost).

### Proof comes from the specs

Capture proof screenshots inside the spec, so tests and proof are the same run:

```ts
test('pricing page', async ({ page }, testInfo) => {
  await page.goto('/pricing');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  if (process.env.PROOF) {
    await page.screenshot({ path: `proof/pricing-${testInfo.project.name}.png`, fullPage: true });
  }
});
```

Run with `PROOF=1` and the one-spec command from `## Verify`. For interactions, keep a video from the run (`video: 'on'` for that run, or a before/after pair). Look at every capture yourself: layout, overflow, clipping, wrapping, contrast, empty/loading/error states. Fix and recapture. Keep proof in `proof/` (not committed unless the repo says so).

Non-page visual work (a component in Storybook) uses Playwright against Storybook the same way, at both viewports.

If the repo has visual regression baselines, update them per its rules; never blindly accept new ones.

### Speed

- While working: run only the affected specs (one-spec command, optionally one project).
- Before shipping (`ship-pr`) or claiming done: run the full e2e suite once.

## 4. Regression impact: what else the change touches

For every changed component, function, hook, util, style token/variable, API route or shared type:

1. **Find usages.** Search imports and references (`rg -n '\bSymbolName\b'`, the language server's "find references", `tsc`-aware tooling). Follow indirect paths: barrel re-exports (`index.ts`), wrapper components, components that render it through others, CSS/token references, API clients calling the route, types used in other packages of a monorepo.
2. **Map usages to pages/routes.** Walk up from each usage to the routes that render or call it.
3. **Map pages to tests.** Find the unit specs and Playwright e2e specs that exercise those usages and pages.
4. **Gaps.** Any usage or page with no covering test.

Write the **Impact map**: a mermaid diagram plus a short table.

```mermaid
flowchart LR
  B[Button: changed] --> H[Header] --> P1["/ (home)"] --> T1[e2e/home.spec.ts]
  B --> F[CheckoutForm] --> P2["/checkout"] --> G1[no e2e spec: gap]
  B --> U[Button.test.tsx]
```

| Changed | Used in | Pages / routes | Tests covering | Gaps |
|---|---|---|---|---|
| `Button` | `Header`, `CheckoutForm` | `/`, `/checkout` | `Button.test.tsx`, `e2e/home.spec.ts` | `/checkout` has no e2e spec |

Then test the impact, not just the change:

- Run the affected unit specs and Playwright e2e specs in addition to the change's own tests.
- Add or update specs for affected pages with no coverage (an e2e spec per page, as in 3). If adding one is out of scope, list it as untested in the report.

Skip the map only for changes with no consumers (docs, a brand-new unused file); say so.

## 5. Always: run the Verify commands

Run every command in `## Verify` (typecheck, lint, tests, build, full e2e suite as listed) before saying done. Read the output; do not infer success from a partial run or an exit code you did not see. Fix failures you caused. If a failure pre-exists on the base branch, confirm that (e.g. `git stash` and rerun, or check CI on main) and report it rather than hiding it.

Never make a check pass by silencing it: no `@ts-ignore`, no `eslint-disable` without a `-- reason` that names the real constraint, no skipped test. Comments you add or touch follow the `workflow` skill's comments rule (ADR 0011).

## 6. Report

End with a short verification report:

- Commands run, each with its exit code and a short output excerpt (and test counts when available). Never send their output to `/dev/null`; a command that could not run says **not run** and why.
- Tests added (unit/component/e2e), and that each was seen failing first; files touched that still have no spec.
- E2E specs added, updated or deleted, and the full e2e result.
- Impact map (diagram + table), the affected specs run, and any untested usage.
- Screenshots/videos captured: viewport + state for each.
- Decisions made along the way (e.g. a behavior chosen when the spec was silent): record lasting ones with the `domain-modeling` skill (ADR or `GLOSSARY.md`), list the rest here.
- **Not verified**: anything you could not run or check, and why (missing env vars, no test setup, no browser, flaky external service). Never leave this out; write "nothing" if it is truly empty.

Do not claim "works", "fixed" or "done" for anything that is not backed by a command or capture in this report.
