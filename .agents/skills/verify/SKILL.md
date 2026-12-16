---
name: verify
description: Testing and verification policy for any code change. Use when implementing a feature, fixing a bug, changing UI, or before claiming work is done, fixed, passing or ready ("verify", "test this", "is it done?", "make sure it works"). Maps the regression impact of the change, runs the affected tests with the project's own tools, escalates to the full suite when impact is high or unclear or no CI covers it, requires screenshots for visual changes, and reports what was verified, what was skipped and why.
---

# Verify

The goal is the least verification time that still gives confidence in the change. CI runs the full suite on every PR; locally, run what the change can break.

Read the repo's `AGENTS.md` first (`## Verify`, `## Proof`, and any testing rules). If the sections are missing, use commands you can confirm exist (`package.json` scripts, Makefile, CI config) and suggest the `setup-skills` skill.

```mermaid
flowchart TD
  C[Change] --> S[1. Find the project's testing strategy]
  S --> M[2. Impact map]
  M --> Q{Contained, traceable,<br/>and CI runs the full suite on the PR?}
  Q -->|yes| A[3. Affected tests + static checks]
  Q -->|no, or unsure| F[3. Full local suite]
  A --> V{Visual change?}
  F --> V
  V -->|yes| P[4. Screenshots]
  V -->|no| R[5. Report]
  P --> R
```

## 1. Find the project's testing strategy

Whose rule wins is defined in the `workflow` skill: the project's explicit rules, then what the repo already does, then the defaults below. Find out:

- **Which tests exist and how they run**: runner(s), commands, where test files live, which kinds (unit, component, API, e2e).
- **When the project writes tests**: test first, after, or only for some layers.
- **How it covers viewports and browsers**: its Playwright projects, device matrix or equivalent. Run that. Do not add a second viewport to tests, or duplicate tests per viewport, when the project has its own coverage strategy.

Use those tools. **Never add a test runner, Storybook or a browser tool to an existing project in order to verify a change.** A project that tests only with Playwright is verified with Playwright.

Defaults, only where the project has no strategy:

- Behavior change: failing test first, then the smallest change that makes it pass. For a bug fix, the failing test reproduces the bug.
- TypeScript: Vitest, plus Testing Library for components. Python: pytest.
- Web pages: Playwright from a local install, one e2e spec per page, at 390px and 1440px, with an `@axe-core/playwright` scan failing on serious or critical violations.
- Stories for reusable UI components when the project has Storybook.
- Tests use user-facing locators, no fixed sleeps, and wait for hydration before interacting with server-rendered pages.

## 2. Impact map

For every changed component, function, hook, util, style token/variable, API route or shared type:

1. **Find usages.** Search imports and references (`rg -n '\bSymbolName\b'`, the language server's "find references"). Follow indirect paths: barrel re-exports, wrapper components, CSS/token references, API clients calling the route, types used in other packages.
2. **Map usages to pages/routes/entry points.** Walk up from each usage to what renders or calls it.
3. **Map those to tests** that exercise them, of whatever kinds the project has.
4. **Note gaps**: any usage or page with no covering test.

Also search for consumers that no import graph shows: the changed file's **name or path as a string** (fixtures and data read at runtime, config, globs), route strings, env var names, event names, DI tokens, template references. How to look depends on the architecture: workspace dependency graph in a monorepo, router files in a web framework, module registration in a DI backend, package imports in Python.

Write the map as a mermaid diagram plus a short table:

```mermaid
flowchart LR
  B[Button: changed] --> H[Header] --> P1["/ (home)"] --> T1[e2e/home.spec.ts]
  B --> F[CheckoutForm] --> P2["/checkout"] --> G1[no test: gap]
  B --> U[Button.test.tsx]
```

| Changed | Used in | Pages / routes | Tests covering | Gaps |
|---|---|---|---|---|
| `Button` | `Header`, `CheckoutForm` | `/`, `/checkout` | `Button.test.tsx`, `e2e/home.spec.ts` | `/checkout` has no test |

For a gap, add a test if the project's strategy calls for one and it is in scope; otherwise list it as untested. Skip the map only for changes with no consumers (docs, a brand-new unused file), and say so.

## 3. Choose the scope and run it

Always run the project's static checks that apply (type check, lint), and the change's own tests.

Run the **full local suite** when any of these is true:

- **High impact**: shared code with many consumers, dependencies or lockfile, build/test/CI config, schema or migrations, auth, payments, or anything the project's `AGENTS.md` lists as high impact.
- **Impact cannot be traced with confidence**: dynamic imports, codegen, string-based routing or lookup, reflection, or a map with holes you cannot close.
- **Selection came back empty** for a change to code or data. An empty selection is not a pass: Vitest `--changed` selected nothing and exited 0 for a breaking change to a JSON file that a test read with `fs` (seen 2026-12-15, Vitest 5.1).
- **No CI covers it**: the project has no CI, CI does not run this kind of test, or this change is what introduces or alters CI.
- The project's rules or Eli Manrique ask for it.

Otherwise run only the **affected tests** from the map, and leave the full suite to CI. There is no unconditional full-suite run before a commit or a PR.

Selecting them: use the map's test files directly, or the runner's own selection as a helper (`vitest run --changed <base>`, `jest --changedSince=<base>`, `turbo run test --affected`; check the installed version's help). If the base ref does not resolve or the runner has no selection, run the full suite for that runner.

**Do not repeat a run that still holds.** A passing result is valid until a file it depends on changes. Note the command and the state it ran on (`git rev-parse HEAD` plus whether the tree was dirty); rerun only what later edits can affect.

Read the output; do not infer success from a partial run or an exit code you did not see. Fix failures you caused. If a failure may pre-exist, confirm it on the base branch in a temporary worktree (`git worktree add --detach <tmp dir> <base>`, remove it afterwards) or from CI on the base branch; never `git stash`, which is shared by all worktrees of the repo. Report a pre-existing failure instead of hiding it.

Never make a check pass by silencing it: no `@ts-ignore`, no `eslint-disable` without a `-- reason` that names the real constraint, no skipped test. Comments you add or touch follow the `workflow` skill's comments rule (ADR 0011).

## 4. Screenshots (mandatory for visual changes)

Any change to what a user sees (layout, styles, copy, components, pages, images) needs screenshots. No project rule or deadline removes this; the project only decides how they are taken and at which viewports.

- Use the project's capture method (`## Proof` in `AGENTS.md`, its e2e tool, its screenshot script, Storybook). Default: Playwright at 390px and 1440px.
- **Take them during the verification run** when possible, so tests and proof are one run. With Playwright:

  ```ts
  if (process.env.PROOF) {
    await page.screenshot({ path: `proof/pricing-${testInfo.project.name}.png`, fullPage: true });
  }
  ```

- For interactions and flows, add a short video or a before/after pair.
- Look at every capture yourself: layout, overflow, clipping, wrapping, contrast, empty/loading/error states. Fix and recapture.
- Keep them in `proof/` (not committed unless the repo says so) and list their paths in the report, so `ship-pr` attaches the same files.
- If the project has visual regression baselines, update them per its rules; never blindly accept new ones.
- If capture is impossible here, say so. The visual change is **not verified** and is not ready to ship.

## 5. Report

End with a short report:

- **Verified**: each command run, its exit code, a short output excerpt (test counts when available) and the commit it ran on. Never send output to `/dev/null`.
- **Scope**: affected or full, and the reason.
- **Impact map**: diagram + table.
- **Screenshots/videos**: path, viewport and state for each.
- **Skipped and why**: tests left to CI, commands that could not run, usages with no coverage. Never leave this out; write "nothing" if it is truly empty.
- Decisions made along the way; record lasting architectural ones with the `domain-modeling` skill.

Do not claim "works", "fixed" or "done" for anything that is not backed by a command or capture in this report.
