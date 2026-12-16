---
name: setup-skills
description: "Adopt an existing repo into Eli Manrique's workflow, or update the shared nopitown/workflow skills in it. Two modes: Audit (default for an existing project; reads the repo, detects its conventions and reports gaps and conflicts without modifying any file) and Apply (installs or updates the skills and implements only the approved improvements, preserving the project's conventions). Use when asked to \"set up skills\", \"audit this repo\", \"update skills\", \"configurar skills\", when AGENTS.md has no Verify/Proof section, and as the last step of new-project."
---

# Setup skills

The skills are generic and identical in every repo. What is specific to this repo lives in its `AGENTS.md` and in the conventions it already follows. Never edit installed skill files to fit a repo.

"Whose rule wins", and which requirements are mandatory, are defined in the `workflow` skill (section "Whose rule wins"). If it is not installed yet, the mandatory ones are: CI running the full suite on every PR, verification relevant to each change, screenshots for visual changes, Conventional Commits, never bypassing hooks or required checks, never overwriting project work without asking.

## Pick the mode

```mermaid
flowchart TD
  R[Request] --> N{Called by new-project?}
  N -->|yes| AP
  N -->|no| Q{Did the request say to apply,<br/>or approve items from a report?}
  Q -->|no, or unsure| AU["Audit: read, report, stop"]
  Q -->|"yes: 'update the skills',<br/>'apply 1 and 3'"| AP["Apply: only what was approved"]
  AU -->|Eli Manrique approves items| AP
```

- **Audit** is the default in an existing project, including for "set up skills" and "configurar skills".
- **Apply** runs when the request asks for the change ("update the skills", "apply 1, 3 and 4", "yes, add CI") or when `new-project` calls this skill. "Update the skills" approves the skill update and the refresh of the managed `AGENTS.md` sections, nothing else.

## Audit

**Modify nothing**: no installs, no `npx skills add` or `update` in the repo, no edits, no formatting, no `git add`, no lockfile changes, no new files. The working tree and `.git` are the same when you finish.

### A1. Detect

Find facts; do not guess. For each item record what the repo does and where you saw it, or "none".

- **Written rules**: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, PR template, push/approval rules, docs about testing or releases.
- **Package manager and runtime**: lockfile or equivalent (`pyproject.toml`, `Cargo.toml`, `go.mod`, ...), `.nvmrc` / `.tool-versions` / `engines`, workspaces.
- **Commands**: scripts in every workspace or the task runner: type check, lint, format check, tests, e2e, build, dev server and port.
- **Testing strategy**: runners, kinds of tests, where they live, which layers have none, Playwright projects and viewports or other device coverage, Storybook, visual regression.
- **CI**: provider and config (`.github/workflows/*`, `.gitlab-ci.yml`, `.circleci/`, `bitbucket-pipelines.yml`, `azure-pipelines.yml`, `Jenkinsfile`, `.buildkite/`, ...), which commands it runs, on which events, caching and parallelism, what it keeps on failure.
- **Hooks**: lefthook, husky, pre-commit or none, what each hook runs, commitlint or an equivalent.
- **Images**: how assets are prepared and rendered.
- **Frontend conventions**: styling, component layout, state, design system.
- **Docs**: where specs, plans and ADRs live, if anywhere.
- **Commit and shipping practice**: recent `git log`, branch names, how PRs are made.
- **Worktree setup**: `.worktreeinclude`, `orca.yaml` (Orca does not read `orca.yml`).
- **Installed skills**: `.agents/skills/`, `.claude/skills`, `skills-lock.json`, and whether any installed skill was customized (see the check in B1; it only writes under a temp dir).

To learn whether a command works, prefer reading recent CI results. Running it in place is off limits in Audit because builds and tests write files; run it only in a disposable copy outside the repo, or report it as **not run**.

### A2. Report

Sort every finding into exactly one of five sections, number the actionable items so they can be approved by number, and then stop.

1. **Already compliant**: mandatory requirements the project meets, with the evidence.
2. **Missing requirements**: mandatory requirements it does not meet. **No CI is always listed here**, as is CI that does not run on PRs or skips tests the project has, and hooks or CI not enforcing Conventional Commits. Each with the smallest fix that fits the project's stack. Only items from the mandatory list go here: a missing `AGENTS.md`, `CLAUDE.md`, managed section, hook tool, lint or `.nvmrc` is an optional improvement, however useful.
3. **Intentional project-specific differences**: where the project deliberately differs from a shared default (Playwright only, desktop-only e2e, CSS Modules, GitLab CI, its own image pipeline). Name the default, what the project does, and the evidence. These are kept. They are not gaps and get no recommendation to change.
4. **Conflicts requiring a decision**: the project contradicts a mandatory requirement, contradicts itself (`AGENTS.md` says one thing, CI does another), or has customized copies of shared skills. State both sides and recommend one.
5. **Optional improvements**: defaults the project is silent on that look worth adopting, plus hygiene (no `AGENTS.md` or managed sections, broken scripts, missing `.env.example`, `.gitignore` entries, missing `.nvmrc`, untested areas, no `orca.yaml`). One line each on the benefit and the cost.

End with what could not be determined or was not run, and the question of which numbered items to apply. Include updating or installing the skills as an item.

## Apply

Do only the approved items, in the order below. Anything else found along the way is reported, not fixed.

### B1. Guard: customized skills

**Before any `npx skills add` or `npx skills update` in a repo that already has `.agents/skills/`.** Both replace skill folders completely: an edited `SKILL.md` was reverted and a file added next to it was deleted, with exit 0 and no prompt (seen 2026-12-15).

The CLI records a content hash per skill in `skills-lock.json`, so compare each installed folder with its recorded hash. This writes only under a temp dir:

```sh
for dir in .agents/skills/*/; do
  s=$(basename "$dir"); t=$(mktemp -d); mkdir "$t/src" "$t/proj"; cp -R "$dir" "$t/src/$s"
  (cd "$t/proj" && npx -y skills add ../src --skill "$s" -a codex -y > ../log 2>&1)
  now=$(node -p 'require(process.argv[1]).skills[process.argv[2]].computedHash' "$t/proj/skills-lock.json" "$s" 2>/dev/null)
  was=$(node -p 'require(process.argv[1]).skills[process.argv[2]].computedHash' "$PWD/skills-lock.json" "$s" 2>/dev/null)
  if [ -z "$now" ] || [ -z "$was" ] || [ "$was" = undefined ]; then echo "UNKNOWN     $s"
  elif [ "$now" = "$was" ]; then echo "unmodified  $s"
  else echo "CUSTOMIZED  $s"; fi
  rm -rf "$t"
done
```

- All `unmodified`: go on.
- Any `CUSTOMIZED` or `UNKNOWN` (no lock entry: hand-written, or an install too old to have a hash) **that the install or update would touch**: stop before running it. Show what differs, and for each customization propose where it goes: a rule in the project's `AGENTS.md` outside the managed markers, dropped because the shared skill now covers it, or kept by not updating that skill. Continue only after Eli Manrique decides. A hand-written skill whose name no shared skill uses is not touched and does not block.

### B2. Install or update the skills

Layout: **one real folder, `.agents/skills/`** (Codex and Grok read it directly; so do Cursor, Gemini CLI, Copilot, OpenCode and others), plus **one committed directory symlink `.claude/skills -> ../.agents/skills`** for Claude Code. No per-skill links, no `.grok/skills/`.

Needs Node.js 22.20+. **First check where the skills already come from**: if `skills-lock.json` exists, read the `source` and `sourceType` of the `workflow` skill.

- `sourceType: "local"` (a path such as `.` or `../workflow`, relative to the repo root): Eli Manrique is working from a local checkout. Refresh from that same path, never from GitHub: `npx skills add <source> --skill '*' -a codex -y` (verified 2026-12-11: the lock keeps the local source after the refresh). Skip `npx skills update -p -y` for these skills.
  - **The recorded path no longer exists** (`test -d <source>` fails, and the refresh fails with `SKILLS_LOCAL_PATH_NOT_FOUND`): ask Eli Manrique where the checkout is now, then run `npx skills add <new path> --skill '*' -a codex -y`. That rewrites `source` in the lock; commit the lock change. The CLI always records the path relative to the repo root, even when given an absolute path (seen 2026-12-11).
- `sourceType: "github"` or no lock yet: use the commands below.
- Skills already installed and current: skip reinstalling.

From the repo root:

```sh
npx skills add nopitown/workflow --skill '*' -a codex -y
npx skills add mattpocock/skills --skill codebase-design --skill domain-modeling --skill improve-codebase-architecture --skill prototype --skill grill-me --skill grilling -a codex -y
```

The second command installs upstream skills from [mattpocock/skills](https://github.com/mattpocock/skills), by name. `grilling` is required: `grill-me` and `improve-codebase-architecture` call it. Never copy upstream skills into this repo or edit them. On an update, also run `npx skills update -p -y` so pinned commits move forward (after B1).

Then link Claude Code to the same folder:

- **`.claude/skills` missing**: `mkdir -p .claude && ln -s ../.agents/skills .claude/skills`.
- **Already the symlink** (`readlink .claude/skills` prints `../.agents/skills`): nothing to do.
- **A real folder from an older install or hand-written skills**: per-skill links into `.agents/skills/` are dropped. Real skill folders move into `.agents/skills/` first (`git mv` when tracked); if a name already exists there with different content, ask which to keep before touching either. When `.claude/skills/` holds nothing else, remove it and create the symlink. Other content in `.claude/` stays.
- **`.grok/skills/` from an older install**: remove it when it holds only links into `.agents/skills/`; real skills in it move the same way.

Check that every agent sees every skill and that git stores a symlink:

```sh
for s in workflow new-project setup-skills ship-pr verify add-asset codebase-design domain-modeling improve-codebase-architecture prototype grill-me grilling; do test -f ".agents/skills/$s/SKILL.md" || echo "missing .agents/skills/$s"; test -f ".claude/skills/$s/SKILL.md" || echo "not visible to Claude: $s"; done
git add .claude/skills && git ls-files -s .claude/skills   # mode 120000 = symlink
```

**Windows**: symlinks need Developer Mode (or admin) and `git config core.symlinks true` before cloning. If symlinks cannot be enabled, fall back to `-a claude-code` (per-skill links, or `--copy`) and say so in the report.

### B3. AGENTS.md managed sections

Create `AGENTS.md` if missing. Own only the content between the markers below; replace it on rerun. **Every line outside the markers belongs to the project and is not moved, merged or reworded.** If the project already has its own section on verification, proof or workflow, leave it as written and have the managed section point to it instead of restating it.

The managed sections hold **facts about this repo and the mandatory requirements, nothing else**. Do not write shared defaults into them (a test runner the repo does not use, viewports it does not test, spec-per-component, frontend rules): once in `AGENTS.md`, a default reads as the project's own rule and can no longer be told apart from one. Older versions of this skill did write them; on an update, replacing the managed content removes them.

```markdown
## Workflow
<!-- workflow:workflow:start (managed by setup-skills) -->
- Start change/fix/build requests with the `workflow` skill. Rules in this file outside the managed sections, and the conventions this repo already follows, win over the shared skills' defaults.
- Mandatory: CI runs the full suite on every PR; verify what a change can break before calling it done; screenshots for every visual change; Conventional Commits; never bypass git hooks or required checks.
- `ship-pr` for "send PR"; `verify` before claiming done; `add-asset` for images; `domain-modeling` for lasting decisions.
- Docs: specs in `<dir>`, plans in `<dir>`, ADRs in `<dir>` (only the locations this repo uses or agreed).
<!-- workflow:workflow:end -->

## Verify
<!-- workflow:verify:start (managed by setup-skills) -->
What to run is chosen per change by the `verify` skill; these are this repo's commands.
- Type check: `<cmd>`
- Lint: `<cmd>`
- Tests (<runner>), all: `<cmd>` (<n> tests)
- Tests, one file or affected: `<cmd>`
- E2E (<tool>, <projects/viewports as configured>): `<cmd>`
- Build: `<cmd>`
- CI: <provider>, `<config path>`, runs <what> on <events>
- High impact here (always full suite): <paths or areas, only if the project named any>
<!-- workflow:verify:end -->

## Proof
<!-- workflow:proof:start (managed by setup-skills) -->
- Start app: `<cmd>` → `http://localhost:<port>`
- Screenshots: `<this repo's capture method>` at <this repo's viewports>
- Output dir: `proof/` (gitignored)
- Attach captures directly to the PR unless this file says otherwise.
<!-- workflow:proof:end -->
```

Leave out any line that has no real value in this repo. A repo without a UI has no `## Proof` section.

If `CLAUDE.md` does not exist, create it with exactly `@AGENTS.md`. If it exists and does not reference `@AGENTS.md`, add that line at the top and keep the rest.

### B4. Approved improvements

Implement each approved item the way the project already works: its package manager, runner, CI provider, hook tool, directories and style. Extend an existing config instead of adding a second one. Read the tool's current docs first, and ask for a version preference before installing anything new (recommend `@latest` unless the repo pins a major it must match).

`new-project`'s layers and `stacks/*.md` describe Eli Manrique's standard version of each piece; use them as the starting point for what the project does not have yet. Notes per item:

- **CI**: GitHub Actions unless the repo has another provider; then extend that provider's config. It runs on every PR and covers what applies: format check, lint, type check, all tests, build, e2e, commit messages. Cache dependencies, run independent jobs in parallel, and keep test reports and screenshots as artifacts on failure.
- **Git hooks**: keep the existing hook tool (default lefthook). Pre-push default: type check plus affected tests, with the full suite when the base ref is missing or selection is empty. Existing hooks are not rewritten unless that was an approved item.
- **Conventional Commits**: commitlint with `@commitlint/config-conventional` in JS/TS repos, or the ecosystem's equivalent, locally and in CI.
- **Playwright** (only if approved for a repo that wants it): local `@playwright/test`, Chromium only, `--with-deps` only on CI, `webServer` with `reuseExistingServer: true`, existing test dir kept.
- **Lint, aliases, shared monorepo packages**: as in `new-project`. In an existing repo report the count of current violations before enabling a rule, and show which files would move before extracting a package.

### B5. Verify and report

- Run what was added or changed and show it working: a new CI config is validated and its commands run locally, a new hook is triggered once, a new script is run. CI that has not run on the provider yet is reported as **not verified on the provider**.
- `git status` and `git diff --stat`: confirm that only approved items changed, and that the project's own conventions, configs and `AGENTS.md` text are as they were.
- Report: what was applied, by item number; the commit pinned in `skills-lock.json`; what was skipped and why; and what is still under "Missing requirements".
