---
name: ship-pr
description: Review the current changes and open a pull request with proof. Use when asked to "code review and send PR", "ship it", "open a PR", "send a PR", "create a pull request", "mandar PR", or to finish a branch. Reviews the diff, verifies it with the verify skill (reusing results and screenshots that still hold), opens a draft PR with a Proof section, watches CI, fixes failures the PR caused, and marks it ready only when the checks pass. Never merges.
---

# Ship PR

"Code review and send PR" means all of the steps below, in order. Repo facts live in `AGENTS.md` (`## Verify`, `## Proof`) and the repo's own rules (CONTRIBUTING, PR template, AGENTS.md/CLAUDE.md instructions). **The repo's shipping restrictions win**: if it says not to push, not to open PRs without approval, not to use drafts, or to use a branch naming scheme or a PR template, follow that. If it requires approval to push, stop after step 5 and ask. The mandatory requirements in the `workflow` skill still apply.

```mermaid
flowchart TD
  R[Review the diff] --> V[verify: reuse what still holds]
  V --> P{Visual change?}
  P -->|yes, no screenshots yet| S[Capture them] --> D
  P -->|no, or already captured| D[Commit, push, open draft PR]
  D --> W[Watch CI]
  W -->|green| OK[Mark ready for review]
  W -->|"red, caused by this PR"| F[Fix, verify, push: max 2 times] --> W
  W -->|"still red, unrelated, or never ran"| X[Stay draft, report]
```

## 1. Know the diff

- `git status`, then the base branch (`gh repo view --json defaultBranchRef -q .defaultBranchRef.name`, or `origin/HEAD`).
- `git diff <base>...HEAD` plus uncommitted changes. Read all of it.
- If on the base branch, create a feature branch before committing.

## 2. Review it

Review as a strict reviewer, not the author. Look for:

- Bugs: wrong logic, unhandled null/empty/error cases, races, off-by-one, broken edge cases.
- Changed behavior without the tests the project's strategy calls for (see the `verify` skill).
- Security: secrets, injection, unsafe input handling, auth checks.
- Leftovers: debug logs, commented-out code, TODOs you added, unrelated changes, generated files that should not be committed.
- Repo conventions from `AGENTS.md`.
- **Comments** (the `workflow` skill's comments rule, ADR 0011): every comment the diff adds, and every existing comment next to changed lines that the change made stale. Remove the ones that restate the code, are commented-out code or dividers, are a `TODO` without a ticket, or explain a workaround whose cause you can fix. Keep the non-obvious why. For a "do not change / ask X first" comment, offer to encode it in a type, test or lint rule instead (ask first). Report the count: "Comments: <n> removed, <m> kept", in the final report and the PR summary.

Fix what you find. Note anything you deliberately leave for the PR description.

If the branch carries a plan file for this work (see the `workflow` skill), delete it in the last commit and move anything still useful into the PR body. If the work settled a lasting architectural decision, record it with the `domain-modeling` skill.

## 3. Verify

Follow the `verify` skill. It decides the scope (affected tests, or the full local suite for high impact, unclear impact, or a repo whose CI does not cover the change).

**Reuse first.** Results and screenshots from earlier in the session count if nothing they depend on has changed since. Rerun only what the review fixes or later edits can affect. Do not add a full-suite run just because a PR is being opened.

If the repo has no CI, run the full local suite and say in the PR that CI is missing (it is a mandatory requirement; suggest `setup-skills`).

## 4. Screenshots

Mandatory for any user-visible change, with no override. Reuse the captures `verify` produced; take new ones only for screens or states that have none or changed since, following `## Proof` in `AGENTS.md`. Look at every capture before using it. A short video (or GIF) for interactions and flows.

No user-visible change: say so in the PR instead of capturing.

## 5. Commit

Commit messages use Conventional Commits (`type(scope): summary`, e.g. `feat(cart): add empty state`, `fix(auth): handle expired token`; types: feat, fix, refactor, test, docs, style, perf, build, ci, chore). Never skip git hooks (lefthook, husky, pre-commit, ...): no `--no-verify`, `-n`, `HUSKY=0`, `LEFTHOOK=0` or similar. If lefthook, husky or commitlint rejects a commit, read the failure, fix the cause (lint, format, types, tests, message format) and retry; repeat until it passes. If the fix needs changes outside the task's scope, stop and report instead.

Small, focused commits with clear messages. Never commit proof files, secrets or `.env` files unless the repo says to.

## 6. Open the PR as a draft

Push the branch if allowed, and open the PR with `--draft`. It becomes ready in step 7.

For schema changes or medium-to-complex process changes, embed a fenced `mermaid` block under the PR summary, even for backend-only changes. Use the names from the diff and show what changed.

- For a schema change, diagram the affected structure, including changed fields and relationships. Use `erDiagram` for relational schemas.
- For a process with branching decisions, retries, state transitions, or handoffs between components, use a flowchart, state diagram, or sequence diagram to show the affected paths.
- When both apply, cover both the schema and the process.

Follow the repo's PR template and any upload method specified in `## Proof`. By default, reference each reviewed capture by its local path in the PR body and pass that same path to `gh pr create` with one `--attach` flag per file. GitHub CLI replaces those references with uploaded URLs.

```sh
gh pr create --draft --title "fix(cart): update the empty state" --body-file pr.md --attach mobile.png --attach desktop.png --attach menu.mp4
```

Use `--attach` only for media files. Mermaid renders directly from the PR body. If an upload fails, the PR stays a draft until the screenshots are in it.

```markdown
## Summary
<what changed and why, 1-5 bullets>

## Proof
| Viewport | State | Capture |
|---|---|---|
| Mobile 390px | <e.g. empty cart> | ![mobile empty cart](mobile.png) |
| Desktop 1440px | <e.g. empty cart> | ![desktop empty cart](desktop.png) |

Desktop menu interaction

![](menu.mp4)

## Regression impact
<the Impact map from verify: diagram + table>

## Checks
- `<command>`: pass (<n> tests), affected | full
- `<command>`: pass

## Not verified
- <what was skipped or left to CI and why, or "nothing">
```

## 7. Watch CI, then mark it ready

A PR is not ready for final approval until its required checks pass.

```sh
gh pr checks <number> --watch     # exit 0: all passed; 8: still pending; other: failed or none
gh pr ready <number>              # only after they pass
```

With another CI provider, read the result from that provider or the commit statuses it reports.

- **Green**: mark the PR ready for review.
- **Red because of this PR**: read the failing job's log, fix the cause, verify, push, watch again. At most two fix attempts; then stop and report. Never get to green by skipping or deleting a test, loosening a check, or editing CI so the check does not run.
- **Red for another reason** (broken base branch, flaky service, missing secret), **no checks appear, or it times out**: leave the PR as a draft and report which check, the relevant log lines, and what is needed. "No checks reported" is not a pass.
- **The PR that introduces CI**: its own run establishes the checks. Run the full suite locally before opening it, then treat its first run like any other.

A project that forbids drafts gets a normal PR; still watch CI and do not call it ready until the checks pass.

## 8. Report

Give the PR URL and its state (draft or ready), the CI result, the local checks, and what was not verified. For a failure, name the check and quote the error. Never merge, approve, enable auto-merge, or override required checks (`gh pr merge --admin` or similar) unless asked.
