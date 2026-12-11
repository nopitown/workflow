---
name: verify
description: Testing and verification policy for any code change. Use when implementing a feature, fixing a bug, changing UI, or before claiming work is done, fixed, passing or ready ("verify", "test this", "is it done?", "make sure it works"). Behavior change means a failing test first; visual change means screenshots at 390px and 1440px; always run the repo's AGENTS.md Verify commands and report what was not verified.
---

# Verify

Repo facts (commands, viewports, screenshot scripts) live in the repo's `AGENTS.md` under `## Verify` and `## Proof`. Read them first. If they are missing, run the `setup-skills` skill, or say so and use the closest commands you can confirm exist (`package.json` scripts, Makefile, CI workflow).

## 1. Classify the change

- **Behavior change** (logic, data, API, state, bug fix): go to 2.
- **Visual change** (layout, styles, copy, components): go to 3.
- **Both**: do 2 and 3.
- **No behavior or visual effect** (refactor, docs, config): run 4 only, and say why no new test was added.

## 2. Behavior change: test first

1. Write a test that captures the expected behavior, using the repo's existing test runner and conventions.
2. Run it and watch it fail for the right reason. A test that passes before the change proves nothing; fix the test.
3. Make the smallest change that makes it pass.
4. Re-run the test, then the full test command from `## Verify`.

For a bug fix, the failing test reproduces the bug. Do not skip the failing step because the fix is "obvious".

## 3. Visual change: screenshots at both viewports

1. Start the app (or Storybook) the way `## Proof` says.
2. Capture each changed screen/state with Playwright (or the repo's screenshot script) at:
   - mobile: 390px wide
   - desktop: 1440px wide
   Use any extra viewports `## Proof` lists.
3. For interactions (hover, open/close, animations, multi-step flows), record a short video or a before/after pair.
4. Look at every capture yourself. Check layout, overflow, clipping, wrapping, contrast and empty/loading/error states. Fix and recapture.
5. Keep the files (default `./proof/`, never committed unless the repo says so) for the PR.

If the repo has visual regression tests, run and update them per its rules; never blindly accept new baselines.

## 4. Always: run the Verify commands

Run every command in `## Verify` (typecheck, lint, tests, build, e2e as listed) before saying done. Read the output; do not infer success from a partial run or an exit code you did not see. Fix failures you caused. If a failure pre-exists on the base branch, confirm that (e.g. `git stash` and rerun, or check CI on main) and report it rather than hiding it.

## 5. Report

End with a short verification report:

- Commands run, each with pass/fail (and test counts when available).
- Tests added, and that each was seen failing first.
- Screenshots/videos captured: viewport + state for each.
- Decisions made along the way (e.g. a behavior chosen when the spec was silent): record lasting ones with the `domain-modeling` skill (ADR or `GLOSSARY.md`), list the rest here.
- **Not verified**: anything you could not run or check, and why (missing env vars, no test setup, no browser, flaky external service). Never leave this out; write "nothing" if it is truly empty.

Do not claim "works", "fixed" or "done" for anything that is not backed by a command or capture in this report.
