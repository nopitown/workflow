# workflow

Eli Manrique's agent skills for Claude Code, Codex and Grok.

## What is in this repo

Two different things live here:

1. **Reusable skills for my projects** (the product): the skills in [`skills/`](skills/) that other repos install. They start new projects and run the daily work in any repo.
2. **Maintaining this repo**: how the repo changes itself. Changes to the skills are not made by hand: an agent opened here uses this repo's own installed skills to question, make and verify them.

```mermaid
flowchart LR
  SRC["skills/<br/>source of the reusable skills"]
  UP["mattpocock/skills<br/>(GitHub)"]

  subgraph P1["Part 1: Reusable skills for my projects"]
    OTHER["Other projects<br/>.agents/skills + .claude/skills symlink"]
  end

  subgraph P2["Part 2: Maintaining this repo"]
    HERE[".agents/skills here<br/>(installed copy, never edit)"]
    AG["Agent in this repo<br/>AGENTS.md rules + docs/adr"]
  end

  SRC -- "npx skills add nopitown/workflow" --> OTHER
  UP -- "installed by setup-skills" --> OTHER
  SRC -- "npx skills add ./ (refresh)" --> HERE
  UP --> HERE
  HERE --> AG
  AG -- "edits after grilling + verification" --> SRC
```

| | Part 1: Reusable skills | Part 2: Maintaining this repo |
|---|---|---|
| Who uses it | Agents in your other projects | Agents opened in this repo |
| What you do | Install, then just ask for work | Ask an agent for a change to the skills |
| Source of truth | `skills/` (pushed to GitHub) | `skills/` (edited here), `AGENTS.md`, `docs/adr/` |
| Installed copy | `.agents/skills/` in each project | `.agents/skills/` in this repo |

---

# Part 1: Reusable skills for my projects

## Principles

- **Generic skills, repo facts in `AGENTS.md`.** Skills are identical in every repo. Commands, ports, viewports, token files and rules specific to one repo live in its `AGENTS.md` (`CLAUDE.md` contains `@AGENTS.md`).
- **Commands and requirements, not template files.** Config files go stale. Skills run official generators at `@latest` (after asking whether you prefer a specific version), read each tool's current docs, configure to stated requirements, and end with a verification checklist, so outdated steps fail loudly.
- **The project's conventions win.** Order: mandatory requirements, then the project's explicit rules, then what the repo already does, then these skills' defaults ([ADR 0012](docs/adr/0012-project-conventions-override-shared-defaults.md)).
- **Proof over claims.** Nothing is "done" without verifying what the change can break, and no visual change ships without screenshots.

## Mandatory vs default

| Mandatory in every project | Default, a project can override |
|---|---|
| CI running the full suite on every PR | Test runner, TDD, unit tests, Storybook |
| Verification relevant to each change, with what was skipped and why | Playwright, viewports, axe scan per page |
| Screenshots for visual changes (tool and viewports are free) | Image pipeline |
| Conventional Commits (stricter is fine) | Frontend rules, code layout, ui-sdk |
| Never bypass hooks or required checks | Hook tool and what each hook runs |
| Never overwrite project work without asking | Where specs, plans and ADRs live |

## The skills

| Skill | Use it for |
|---|---|
| [`new-project`](skills/new-project/SKILL.md) | Create a project from scratch: ask, scaffold with official generators, configure by layer ([stacks](skills/new-project/stacks/)), verify. |
| [`setup-skills`](skills/setup-skills/SKILL.md) | Adopt an existing repo. **Audit** (default) reports without modifying anything; **Apply** installs/updates the skills and implements the approved items. |
| [`workflow`](skills/workflow/SKILL.md) | Entry point for any change/fix/build request: clarify, plan, build, impact, ship, record. |
| [`verify`](skills/verify/SKILL.md) | Testing policy: impact map, affected tests with the project's own tools, full suite when impact is high or unclear, screenshots for visual changes, report what was skipped. |
| [`ship-pr`](skills/ship-pr/SKILL.md) | "Code review and send PR": review, verify, proof, Conventional Commits, draft PR, watch CI, mark ready when green. |
| [`add-asset`](skills/add-asset/SKILL.md) | Add an image or static asset with the project's image pipeline, or at 2x its rendered size via an `asset:add` script when it has none. |

### Upstream skills (installed, not copied)

`setup-skills` also installs these from [mattpocock/skills](https://github.com/mattpocock/skills), pinned in `skills-lock.json`:

| Skill | Why |
|---|---|
| `grill-me` | Interview Eli Manrique before starting, for unclear or large requests or when asked. Runs only when named (`/grill-me`). |
| `grilling` | The interview itself; `grill-me` and `improve-codebase-architecture` call it. |
| `prototype` | Throwaway code to settle a UI or logic question before building. |
| `domain-modeling` | Record agreed decisions: ADRs and `GLOSSARY.md`. |
| `codebase-design` | Deep-module vocabulary for designing and improving code. |
| `improve-codebase-architecture` | Architecture review with refactor candidates. Runs only when named. |

## Two entry points

```mermaid
flowchart TB
  subgraph NEW[New project]
    N1[new-project: ask what + stack + versions, confirm layout] --> N2[official generators at agreed versions, latest by default]
    N2 --> N3[configure to requirements: base, stack, frontend]
    N3 --> SS
  end
  subgraph EXIST[Existing repo]
    E1["npx skills add nopitown/workflow ..."] --> SS
  end
  SS["setup-skills: audit, then apply approved items"] --> V[verification checklist]
  V --> W[Daily work: workflow skill]
```

### New project

Install `new-project` once per machine (global), then ask the agent for a new project in an empty folder:

```sh
npx skills add nopitown/workflow --skill new-project -g -a codex -a claude-code -y
```

Globally it keeps the per-skill link in `~/.claude/skills/` (that folder usually holds other skills, so it is not replaced by a symlink); Grok reads `~/.agents/` and `~/.claude/` itself.

It asks what you are building (one question at a time), recommends a stack (Next.js, TanStack Start, NestJS, Python uv + FastAPI), asks whether you prefer specific Node or framework versions (default: latest, Node LTS), shows the layout as a diagram, and only scaffolds after you confirm. It produces:

- a Turborepo monorepo (`apps/*`, `packages/*`) with npm workspaces, even for one app, and a root `.nvmrc` (every JS/TS project has one; CI reads it);
- lefthook (Prettier + ESLint on staged files, commitlint on commit-msg, type-check and affected tests on pre-push), Conventional Commits enforced locally and in CI;
- shared packages: `packages/typescript-config` (base, react, nextjs, node) and `packages/eslint-config` (base, react, next, node: typescript-eslint, jsx-a11y strict, no `../../` imports, no bare `@ts-ignore`, no `eslint-disable` without a reason or unused, no commented-out code, Prettier compat), extended by every app and package;
- when there is a UI, from day one: `packages/ui` (foundation components as atoms/molecules/organisms on `@ui-sdk/react`, each with a Vitest spec and a story, imported per component as `@repo/ui/atoms/button`), `packages/tailwind-config` (CSS-first Tailwind v4: ui-sdk layers, `@theme` tokens, `@source` for the ui package) and a standalone `apps/storybook` that collects the ui stories;
- per app: `@/` aliases, domain folders (domain components only), Vitest (or pytest), and for UI apps Tailwind v4 through the shared stylesheet, Testing Library, Playwright (mobile 390 / desktop 1440, axe scan per page), an `asset:add` script;
- CI on every PR running the full suite (format, lint, types, tests, build, e2e, commitlint) in parallel jobs, keeping reports and screenshots on failure;
- a `.gitignore` built from the generators' files plus gitignore.io stack entries and Eli Manrique's required entries, and an `.env.example` per app (names only). OS and editor files (`.DS_Store`, `.idea/`, `.vscode/` settings) belong in your global `~/.config/git/ignore`, not in repos;
- Orca worktree setup: a `.worktreeinclude` copying the gitignored env files into each new worktree, and an `orca.yaml` whose setup installs dependencies from the lockfile and opens a Dev Server tab;
- a `package-lock.json` committed after exactly one `npm install`; everything after that (checklist, CI, `orca.yaml`, fresh clones) uses `npm ci`, and a lockfile is never deleted to make an install pass ([ADR 0010](docs/adr/0010-lockfile-one-install-then-ci.md));
- `setup-skills` already run, and a first commit that passed every hook;
- a report with one row per verification line: the command run, its real exit code and an output excerpt (output is never sent to `/dev/null`), or "not run" / "not applicable" with the reason; no dash, no substituted check, no "all passed" without evidence.

Run inside a repo that already has commits or the skills installed, it continues in place: no new `git init`, no overwritten files, and skills refreshed from the source they were installed from.

### Existing repo

From the repo root (Node.js 22.20+):

```sh
npx skills add nopitown/workflow --skill '*' -a codex -y
mkdir -p .claude && ln -s ../.agents/skills .claude/skills
```

Then ask the agent to **run `setup-skills`**. It starts in **Audit** mode: it reads the repo, detects its conventions, changes nothing, and reports five things:

1. already compliant
2. missing requirements (no CI is always one)
3. intentional project-specific differences (kept)
4. conflicts that need a decision
5. optional improvements

Then say which items to apply ("apply 1, 3 and 4"). **Apply** installs the upstream skills, writes the managed `AGENTS.md` sections (repo facts and the mandatory rules only) and implements those items the way the project already works.

Commit `.agents/skills/`, the `.claude/skills` symlink, `skills-lock.json`, `AGENTS.md` and `CLAUDE.md`. In repos set up with the older layout (per-skill links in `.claude/skills/`, a `.grok/skills/` folder), Apply moves any real skills into `.agents/skills/` (asking on name clashes), replaces `.claude/skills/` with the symlink and removes `.grok/skills/`.

### Update a project

Ask the agent to **update the skills** in the repo. Before reinstalling, `setup-skills` compares each installed skill with its hash in `skills-lock.json` and stops if one was customized, because the `skills` CLI replaces skill folders without asking. For the global `new-project`: `npx skills update -g -y`.

**First update from a version older than 2026-12-15.** The project's installed `setup-skills` has no such check yet, so do not ask it to update itself. Run the new one from outside the project instead, in an agent opened in the project:

> Read `<path to an up-to-date checkout of this repo>/skills/setup-skills/SKILL.md` and follow it in Audit mode. Do not use the installed setup-skills, and do not install or update anything yet.

The audit lists any customized skills. Decide what happens to each (usually: move the rule into the project's `AGENTS.md`), then approve the update.

## Daily work: `workflow`

Just ask for the change, in English or Spanish ("fix the header", "agrega un filtro"). The `workflow` skill routes it, reading every command from `AGENTS.md`:

```mermaid
flowchart LR
  R[Request] --> C{Clear and small?}
  C -- yes --> B[Build: verify]
  C -- unclear or large --> G[grilling / grill-me]
  C -- unsure look or feel --> P[prototype: 3+ options, tabs]
  G --> PL[Plan]
  P --> PL
  PL -- module structure changes --> CD[codebase-design]
  PL --> B
  CD --> B
  B --> I["Impact map: affected tests,<br/>or full suite if high impact / unclear"]
  I -- "send PR" --> S["ship-pr: draft PR,<br/>ready when CI is green"]
  I --> D{Decision agreed?}
  S --> D
  D -- yes --> DM[domain-modeling: ADR, GLOSSARY.md]
```

`improve-codebase-architecture`, `setup-skills` and `new-project` stay outside the flow and run on request. Image and asset requests go to `add-asset`.

Spec and Plan files scale with the change: none for small work, a plan in chat and the PR for medium work, `docs/specs/` and `docs/plans/` for large work (the plan is deleted before merge). A project's own locations win.

Eli Manrique's defaults, used where a project is silent:

- **Prototypes**: at least 3 options in one page with tabs (overrides the upstream `prototype` skill, which is not edited).
- **Code organization**: by domain; shared code only once two domains use it; no speculative abstractions; `@/` imports, never `../../`.
- **Tests**: failing test first; Vitest or pytest; a Playwright e2e spec per page with an axe scan at 390 and 1440 px.
- **Frontend**: [FRONTEND.md](skills/workflow/FRONTEND.md): ui-sdk first, atomic foundation UI in `packages/ui`, typography variants, no `useEffect`, server components with client islands, accessibility, image rules.
- **Regression impact**: before shipping, map changed symbols to usages, pages and tests (diagram + table); the map decides what runs locally ([ADR 0013](docs/adr/0013-affected-tests-locally-full-suite-in-ci.md)).
- **Versions**: ask before choosing Node or framework versions; default to latest and Node LTS.
- **Comments**: only the non-obvious why; no restating the code, commented-out code, dividers or ticketless `TODO`s ([ADR 0011](docs/adr/0011-moderate-comments-rule.md)).
- **Diagrams**: plans, architecture and flows come with a mermaid diagram.

## Where skills are installed in a project

One real folder per repo, `.agents/skills/`, installed by the [`skills` CLI](https://github.com/vercel-labs/skills) with `-a codex` (checked against v1.10.1), and one committed directory symlink for Claude Code:

| Agent | Reads | How |
|---|---|---|
| Codex (and other `.agents` readers: Cursor, Gemini CLI, Copilot, OpenCode, ...) | `.agents/skills/<name>/` | real files (canonical copy) |
| Grok Build | `.agents/skills/` directly (also `.claude/`, `.cursor/`, `.grok/`) | no link needed |
| Claude Code | `.claude/skills/` only | `.claude/skills` → `../.agents/skills` (one directory symlink, so skills added later show up too) |

```mermaid
flowchart LR
  CLI["npx skills add ... -a codex"] --> A[".agents/skills/ (real files)"]
  L[".claude/skills (symlink)"] --> A
  Codex & Grok --> A
  Claude[Claude Code] --> L
```

**Windows**: symlinks need Developer Mode (or admin) and `git config core.symlinks true` before cloning; without them git checks the link out as a text file and Claude Code sees no skills. If symlinks cannot be enabled, install with `-a claude-code` instead (per-skill links, or add `--copy` for real copies).

**Verified**: `-a codex` installs real folders only in `.agents/skills/` and records each skill with a content hash in `skills-lock.json` (local checkout, 2026-12-11); Claude Code 2.1.339 lists a skill that exists only in `.agents/skills/` through the committed `.claude/skills` symlink (git mode `120000`), and Grok's own docs list `.agents/` as a skill root (2026-12-11); upstream skills install by name from nested folders and the lock records `source`, `commit` and `skillPath` (`mattpocock/skills` at `26fa27a`, 2026-12-11). The `new-project` generator commands and requirements were run end to end in a scratch monorepo on 2026-12-11 (TanStack Start, Next.js, NestJS, Python apps).

**Assumed, not verified**: a live Grok session listing the skills from `.agents/skills/`, the global install paths used by `-g`, that `npx skills update -p -y` moves the pin forward (CLI docs), and that Grok honours `disable-model-invocation`.

---

# Part 2: Maintaining this repo

**Changes to the reusable skills are not made by hand.** Open an agent (Claude Code, Codex, Grok) in this repo and ask for the change. It reads [`AGENTS.md`](AGENTS.md) and uses this repo's own installed skills to question, make and verify it.

```mermaid
flowchart TD
  R["Eli asks for a change"] --> BD{"Larger request in one line?"}
  BD -- yes --> D["Brain dump: vision, must have, don't want, open doubts"]
  BD -- no --> G
  D --> G["grilling / grill-me: one question at a time, each with a recommendation"]
  G --> PB["Push back if it contradicts docs/adr or an existing rule"]
  PB --> P["Proposal with a mermaid diagram"]
  P --> OK{"Agreed?"}
  OK -- no --> G
  OK -- yes --> E["Edit skills/ + README, refresh .agents/skills"]
  E --> V["Verify in a scratch repo"]
  V --> A["ADR in docs/adr via domain-modeling"]
  A --> C["Conventional commit, hooks never bypassed"]
  C --> S["Stop: Eli reviews and pushes"]
```

- **Questioned first.** Every request goes through `grilling` before any edit: what problem it solves, which rules or skills it conflicts with or duplicates, what it touches, whether it is a verified fact or an assumption, whether it belongs in a generic skill or one repo's `AGENTS.md`, and whether it can be a command plus a requirement instead of a stored file.
- **Decisions are recorded** in [`docs/adr/`](docs/adr/) with `domain-modeling`; agents cite them when they push back.
- **Never pushed by an agent.** Eli Manrique reviews the local commits and pushes.
- **CI** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) checks on every PR and push to `main` that skill frontmatter parses, `.agents/skills/` matches `skills/`, and commit messages are conventional.

## `skills/` vs `.agents/skills/`

| Folder | What it is | Edit it? |
|---|---|---|
| `skills/` | Source of the reusable skills; what other projects install | **Yes, always here** |
| `.agents/skills/` | Installed copy the agents in this repo use (this repo's skills from the local checkout, plus upstream skills) | **Never**: overwritten on refresh, never reaches other repos |
| `.claude/skills` | Symlink to `.agents/skills` for Claude Code | No |

After editing `skills/`, refresh the installed copy and commit it with the change:

```sh
npx skills add ./ --skill '*' -a codex -y
for s in $(ls skills); do diff -rq "skills/$s" ".agents/skills/$s"; done   # no output = in sync
```

A skill deleted from `skills/` is not removed by the refresh: delete `.agents/skills/<name>` too. Update the upstream skills with `npx skills update -p -y`.

`skills-lock.json` records a local source as a path relative to the repo root; the CLI does so even when given an absolute path (seen 2026-12-11). Here it is `.`, so the refresh above keeps working after this repo moves (checked in a clone elsewhere: exit 0, lock unchanged). A project installed from this checkout records a path like `../workflow`. When either repo moves, its refresh fails with `SKILLS_LOCAL_PATH_NOT_FOUND`: re-point it from the project root with `npx skills add <new path to this repo> --skill '*' -a codex -y` and commit the rewritten lock (`setup-skills` does this when it finds the path missing).

Verified 2026-12-11: `claude -p` and `codex exec` started in this repo list the skills (Claude lists `grill-me` and `improve-codebase-architecture` only as slash commands because they set `disable-model-invocation`), and a one-line change request was answered with a brain-dump request and questions instead of edits.

## Evals: do the skills work?

An eval is a test for a skill: a real agent gets an ordinary request in a throwaway project, and its transcript is graded against what the skill says it should do.

```mermaid
flowchart LR
  C["evals/cases/&lt;case&gt;: project + prompt"] --> A["claude -p in a temp copy, with skills/"]
  A --> T[Transcript]
  T --> G["Scripted checks + an AI judge for the final message"]
  G --> S["Score per expectation, e.g. 4/5"]
```

```sh
node evals/run.mjs verify-cart-bug --runs 5              # with the skills in skills/
node evals/run.mjs verify-cart-bug --runs 5 --baseline   # same request, no skills
```

- Run it before and after changing a skill and compare. Agents vary between runs, so one run proves little.
- Every run is a paid agent session, so evals run on demand, not in CI. They need `claude` logged in; they do not cover Codex or Grok.
- Personal settings, plugins and hooks are not loaded. Transcripts and grades go to `evals/results/` (gitignored).
- A case is a folder with `project/` (what the agent sees), `case.json` (prompt and expectations) and `grade.mjs` (hidden checks on the result). `change/` holds an unfinished change or a pull request to work on.
- Cases about pull requests use a local git remote and a fake `gh` (`evals/fake-gh/`), so nothing reaches GitHub.

## Layout

```
skills/<name>/SKILL.md      # Part 1 source: one folder per skill, frontmatter name + description
skills/new-project/stacks/  # per-stack commands and requirements
skills/workflow/FRONTEND.md # frontend rules used by workflow and verify
.agents/skills/             # Part 2: installed copy this repo's agents use (never edit)
.claude/skills              # Part 2: symlink to .agents/skills for Claude Code
skills-lock.json            # pins the installed skills
AGENTS.md                   # Part 2: rules for changing this repo (CLAUDE.md imports it)
evals/                      # Part 2: evals for the skills (not installed in other projects)
docs/adr/                   # Part 2: why the skills are the way they are
docs/specs/                 # Part 2: requirements of larger changes to this repo
.github/workflows/ci.yml    # Part 2: checks for this repo
```

New skills go in `skills/<name>/SKILL.md`: generic, setup as commands + requirements, repo-specific facts in that repo's `AGENTS.md`. Ask an agent here to add them, as above.
