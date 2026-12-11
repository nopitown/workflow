---
name: ship-pr
description: Review the current changes and open a pull request with proof. Use when asked to "code review and send PR", "ship it", "open a PR", "send a PR", "create a pull request", "mandar PR", or to finish a branch. Reviews the diff, runs the AGENTS.md Verify commands, fixes failures, captures screenshots/video per AGENTS.md Proof, and opens the PR with a Proof section.
---

# Ship PR

"Code review and send PR" means all of the steps below, in order. Repo facts live in `AGENTS.md` (`## Verify`, `## Proof`) and the repo's own rules (CONTRIBUTING, PR template, AGENTS.md/CLAUDE.md instructions). **The repo's rules win**: if it says not to push, not to open PRs without approval, to use a branch naming scheme or a PR template, follow that. If it requires approval to push, stop after step 5 and ask.

## 1. Know the diff

- `git status`, then the base branch (`gh repo view --json defaultBranchRef -q .defaultBranchRef.name`, or `origin/HEAD`).
- `git diff <base>...HEAD` plus uncommitted changes. Read all of it.
- If on the base branch, create a feature branch before committing.

## 2. Review it

Review as a strict reviewer, not the author. Look for:

- Bugs: wrong logic, unhandled null/empty/error cases, races, off-by-one, broken edge cases.
- Missing tests for changed behavior (see the `verify` skill).
- Security: secrets, injection, unsafe input handling, auth checks.
- Leftovers: debug logs, commented-out code, TODOs you added, unrelated changes, generated files that should not be committed.
- Repo conventions from `AGENTS.md`.
- **Comments** (the `workflow` skill's comments rule, ADR 0011): every comment the diff adds, and every existing comment next to changed lines that the change made stale. Remove the ones that restate the code, are commented-out code or dividers, are a `TODO` without a ticket, or explain a workaround whose cause you can fix. Keep the non-obvious why. For a "do not change / ask X first" comment, offer to encode it in a type, test or lint rule instead (ask first). Report the count: "Comments: <n> removed, <m> kept", in the final report and the PR summary.

Fix what you find. Note anything you deliberately leave for the PR description.

If the work settled a design decision or introduced/changed a domain term, record it with the `domain-modeling` skill (ADR in the repo's decisions folder, `GLOSSARY.md`) and mention it in the PR summary.

## 3. Verify

Follow the `verify` skill: run every command in `## Verify`, fix failures, re-run until green. A failure that also happens on the base branch is reported, not hidden.

Web projects: the **full** Playwright e2e suite (all specs, both viewports) must pass before opening the PR, not just the affected specs. Every page added or changed in the diff has an up-to-date spec; a removed page has its spec deleted.

Include the `verify` skill's **Impact map** (mermaid diagram + table) in the PR body under `## Regression impact`, with the affected specs that were run and any usage left untested.

## 4. Capture proof

For any user-visible change, follow `## Proof` in `AGENTS.md`:

- Screenshots of each changed screen/state at **390px** (mobile) and **1440px** (desktop), plus any extra viewports listed.
- A short video (or GIF) for interactions and flows.
- Look at every capture before using it.

No user-visible change: say so in the PR instead of capturing.

## 5. Commit

Commit messages use Conventional Commits (`type(scope): summary`, e.g. `feat(cart): add empty state`, `fix(auth): handle expired token`; types: feat, fix, refactor, test, docs, style, perf, build, ci, chore). Never skip git hooks (lefthook, husky, pre-commit, ...): no `--no-verify`, `-n`, `HUSKY=0`, `LEFTHOOK=0` or similar. If lefthook, husky or commitlint rejects a commit, read the failure, fix the cause (lint, format, types, tests, message format) and retry; repeat until it passes. If the fix needs changes outside the task's scope, stop and report instead.

Small, focused commits with clear messages. Never commit proof files, secrets or `.env` files unless the repo says to.

## 6. Upload proof so it renders on GitHub

Use the method `## Proof` names. If none is named, default to a proof branch, which is a push, so it needs the same permission as pushing the PR branch:

```sh
# one-time per repo: an orphan branch that only holds proof assets
git worktree add --orphan -b proof-assets ../_proof-assets   # git >= 2.42; else create the orphan branch manually
# per PR: copy files into a folder named after the branch, commit, push
mkdir -p ../_proof-assets/<branch> && cp proof/* ../_proof-assets/<branch>/
git -C ../_proof-assets add . && git -C ../_proof-assets commit -m "proof: <branch>" && git -C ../_proof-assets push -u origin proof-assets
```

Embed with `https://github.com/<owner>/<repo>/blob/proof-assets/<branch>/<file>?raw=true`; these render for anyone who can see the repo, private repos included. GitHub only plays inline video from its own uploads, so link `.mp4` files, or convert short clips to GIF (`ffmpeg -i in.mp4 -vf "fps=10,scale=720:-1" out.gif`) to show them inline. If upload is not possible, open the PR anyway, attach nothing, and list the local file paths under "Not verified / needs manual upload".

## 7. Open the PR

Push the branch (if allowed) and open it with `gh pr create`. Use the repo's PR template if it has one, and make sure the body includes:

```markdown
## Summary
<what changed and why, 1-5 bullets>

## Proof
| Viewport | State | Capture |
|---|---|---|
| Mobile 390px | <e.g. empty cart> | ![mobile empty cart](<url>) |
| Desktop 1440px | <e.g. empty cart> | ![desktop empty cart](<url>) |
| Desktop 1440px | <interaction, e.g. open menu> | [video](<url>) |

## Checks
- `<command>`: pass (<n> tests)
- `<command>`: pass

## Not verified
- <what was not checked and why, or "nothing">
```

## 8. Report

Give the PR URL, the checks and results, and what was not verified. Do not merge, approve, or enable auto-merge unless asked.
