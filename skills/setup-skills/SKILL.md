---
name: setup-skills
description: Install or update the shared nopitown/workflow skills in the current repo and write its AGENTS.md Workflow, Verify and Proof sections. Use once per project and again to update, when asked to "set up skills", "update skills", "setup workflow", "configurar skills", or when AGENTS.md has no Verify/Proof section. Installs for Claude, Codex and Grok, scans the repo's scripts, tests, CI and screenshot tooling, and ends with a gaps report.
---

# Setup skills

Principle: the skills are generic and identical in every repo. Everything specific to this repo goes in its `AGENTS.md`. Never edit installed skill files to fit a repo; put the fact in `AGENTS.md` instead.

Safe to rerun: every step updates in place.

## 1. Install or update the skills

Needs Node.js 22.20+. From the repo root:

```sh
npx skills add nopitown/workflow --skill '*' -a codex -a claude-code -a grok -y
npx skills add mattpocock/skills --skill codebase-design --skill domain-modeling --skill improve-codebase-architecture --skill prototype --skill grill-me --skill grilling -a codex -a claude-code -a grok -y
```

The second command installs upstream skills from [mattpocock/skills](https://github.com/mattpocock/skills), by name (the CLI finds them in nested folders such as `skills/engineering/`). `grilling` is required: `grill-me` and `improve-codebase-architecture` call it. Never copy upstream skills into this repo or edit them; they stay pinned and updatable through `skills-lock.json`.

- `codex` installs to `.agents/skills/` (the shared location also read by Cursor, Gemini CLI, Copilot, OpenCode and others).
- `claude-code` installs to `.claude/skills/`, `grok` (Grok Build) to `.grok/skills/`, as links to `.agents/skills/`.
- `skills-lock.json` pins the source commit. On a rerun (update), also run `npx skills update -p -y` so the pinned commit moves forward for skills that were already installed.

Then check that every agent sees every skill:

```sh
for d in .agents/skills .claude/skills .grok/skills; do for s in workflow setup-skills ship-pr verify codebase-design domain-modeling improve-codebase-architecture prototype grill-me grilling; do test -f "$d/$s/SKILL.md" || echo "missing $d/$s"; done; done
```

If anything is missing (CLI failed, no Node, symlinks unsupported e.g. on Windows), rerun with `--copy`, or copy the folders yourself from `.agents/skills/<name>/` (or a clone of the source repo) into the missing directory. Commit the skill folders and `skills-lock.json`.

## 2. Scan the repo

Find facts; do not guess. Record the exact command for each item, or "none".

- **Package manager**: lockfile (`pnpm-lock.yaml`, `yarn.lock`, `bun.lockb`, `package-lock.json`) or equivalent (`Cargo.toml`, `pyproject.toml`, `go.mod`, `Makefile`, `justfile`).
- **Scripts**: `package.json` `scripts` (every workspace in a monorepo) or the equivalent task runner.
- **Tests**: runner (Vitest, Jest, Playwright, pytest, cargo test, ...), the command, and the test count. Get the count by running the suite (or the runner's list mode, e.g. `vitest list`, `jest --listTests`, `pytest --collect-only -q`); report it.
- **Type check**: `tsc --noEmit`, `typecheck` script, `mypy`, etc.
- **Lint / format**: ESLint, Biome, Prettier check, Ruff, clippy.
- **Build**: build script and output dir.
- **Storybook**: `.storybook/`, `storybook` / `build-storybook` scripts.
- **Playwright / screenshots**: `playwright.config.*`, existing screenshot or visual-regression scripts, configured projects/viewports.
- **Dev server**: command and port (from scripts, framework config or `.env.example`).
- **CI**: `.github/workflows/*` (or other CI config): which of the above it runs, on which events.
- **Viewports**: any required breakpoints in design tokens, Tailwind config, Playwright projects or docs. 390px and 1440px are always required.
- **Decisions**: existing ADR folder (`docs/adr/`, `docs/decisions/`, `adr/`, ...) and `GLOSSARY.md`. If none exists, use `docs/adr/` (the `domain-modeling` default); do not create it until the first ADR.
- **Repo rules**: existing `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, PR template, push/approval rules.

Run each Verify command once to confirm it works. Note any that fail.

## 3. Write AGENTS.md managed sections

Create `AGENTS.md` if missing. Keep every existing line. Own only the content between these markers; replace it on rerun. If a hand-written `## Workflow`, `## Verify` or `## Proof` section already exists without markers, keep its content, merge it into the managed section, and tell the user.

```markdown
## Workflow
<!-- workflow:workflow:start (managed by setup-skills) -->
- Start every change/fix/build request with the `workflow` skill: clarify → plan → build (`verify`) → ship (`ship-pr`) → record (`domain-modeling`).
- `grill-me`: only for unclear or large requests, or when the owner asks. Small, clear changes go straight to work.
- `prototype`: answer a UI or logic question with throwaway code before building the real thing.
- When using `prototype`: always at least 3 options, all in ONE page with tabs to switch between them (not separate pages or routes, not stacked one after another).
- `domain-modeling`: record agreed decisions as ADRs in `<decisions dir, e.g. docs/adr/>` and terms in `GLOSSARY.md`.
- `codebase-design` / `improve-codebase-architecture`: when the owner asks for a refactor or an architecture review.
- `verify` before claiming done; `ship-pr` for "code review and send PR".
- `grill-me` and `improve-codebase-architecture` only run when named explicitly, e.g. `/grill-me` or "use grill-me".
- Diagrams: the owner learns best from diagrams. When explaining a plan, architecture, flow or how something works, include one (`mermaid` in markdown, PRs and ADRs; an inline visual in chat when supported). PRs that change a flow include a small diagram of it.
<!-- workflow:workflow:end -->

## Verify
<!-- workflow:verify:start (managed by setup-skills; edit freely, rerun keeps what still exists) -->
Run all before claiming done:
- Typecheck: `<cmd>`
- Lint: `<cmd>`
- Unit tests: `<cmd>` (<n> tests)
- E2E: `<cmd>`
- Build: `<cmd>`
<!-- workflow:verify:end -->

## Proof
<!-- workflow:proof:start (managed by setup-skills) -->
- Start app: `<cmd>` → `http://localhost:<port>` (or Storybook: `<cmd>`)
- Screenshots: `<cmd or Playwright snippet>` at 390px (mobile) and 1440px (desktop)<, plus extra viewports>
- Video for interactions: Playwright `recordVideo` (`<cmd>`), or `<repo script>`
- Output dir: `proof/` (gitignored)
- Upload for PRs: `proof-assets` branch (see ship-pr), or `<repo-specific method>`
<!-- workflow:proof:end -->
```

Only list commands that exist in this repo. If there is no screenshot script, include a minimal Playwright snippet that works with what is installed, e.g.:

```sh
npx playwright screenshot --viewport-size=390,844 --full-page http://localhost:<port>/<path> proof/<name>-390.png
npx playwright screenshot --viewport-size=1440,900 --full-page http://localhost:<port>/<path> proof/<name>-1440.png
```

Add `proof/` to `.gitignore` if not there.

## 4. CLAUDE.md

If `CLAUDE.md` does not exist, create it with exactly:

```
@AGENTS.md
```

If it exists and does not reference `@AGENTS.md`, add that line at the top and keep the rest.

## 5. Gaps report

End with a report to the user:

- Skills: installed/updated, the commit pinned in `skills-lock.json`, and which agent dirs were verified vs copied by hand.
- AGENTS.md: sections created or updated.
- Gaps, each with a one-line suggested fix. Check at least:
  - no tests, or test command fails
  - no type check / lint / build
  - no Playwright or screenshot script
  - no Storybook (only if the repo has a component library)
  - CI does not run tests, type check, lint or build (name which)
  - Verify commands that failed when run
  - anything assumed instead of confirmed

Do not fix gaps unless asked; report them.
