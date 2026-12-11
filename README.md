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
- **Proof over claims.** Nothing is "done" without the repo's Verify commands, tests (failing first), Playwright e2e at 390 and 1440 px, and screenshots from the same run.

## The skills

| Skill | Use it for |
|---|---|
| [`new-project`](skills/new-project/SKILL.md) | Create a project from scratch: ask, scaffold with official generators, configure by layer ([stacks](skills/new-project/stacks/)), verify. |
| [`setup-skills`](skills/setup-skills/SKILL.md) | Adopt an existing repo (and last step of `new-project`): install/update skills, write `AGENTS.md` sections, gaps report, offer missing setup. |
| [`workflow`](skills/workflow/SKILL.md) | Entry point for any change/fix/build request: clarify, plan, build, impact, ship, record. |
| [`verify`](skills/verify/SKILL.md) | Testing policy: failing test first, spec per file/component/page, Playwright + axe at 390/1440, impact map, Verify commands, report what was not verified. |
| [`ship-pr`](skills/ship-pr/SKILL.md) | "Code review and send PR": review, verify, full e2e, proof, Conventional Commits, PR with Proof and Regression impact. |
| [`add-asset`](skills/add-asset/SKILL.md) | Add an image or static asset at 2x its rendered size via one `asset:add` script. |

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
  SS[setup-skills: install skills, write AGENTS.md, gaps report, offer missing setup] --> V[verification checklist]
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
- lefthook (Prettier + ESLint on staged files, commitlint on commit-msg, type-check and tests on pre-push), Conventional Commits enforced locally and in CI;
- shared packages: `packages/typescript-config` (base, react, nextjs, node) and `packages/eslint-config` (base, react, next, node: typescript-eslint, jsx-a11y strict, no `../../` imports, no bare `@ts-ignore`, no `eslint-disable` without a reason or unused, no commented-out code, Prettier compat), extended by every app and package;
- when there is a UI, from day one: `packages/ui` (foundation components as atoms/molecules/organisms on `@ui-sdk/react`, each with a Vitest spec and a story, imported per component as `@repo/ui/atoms/button`), `packages/tailwind-config` (CSS-first Tailwind v4: ui-sdk layers, `@theme` tokens, `@source` for the ui package) and a standalone `apps/storybook` that collects the ui stories;
- per app: `@/` aliases, domain folders (domain components only), Vitest (or pytest), and for UI apps Tailwind v4 through the shared stylesheet, Testing Library, Playwright (mobile 390 / desktop 1440, axe scan per page), an `asset:add` script;
- CI running format, lint, types, tests, build and e2e;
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

Then ask the agent to **run `setup-skills`**. It installs the upstream skills, scans the repo, writes the managed `## Workflow`, `## Verify` and `## Proof` sections in `AGENTS.md`, creates `CLAUDE.md`, and ends with a gaps report (missing tests, specs, hooks, aliases, a11y checks, CI steps). It **changes nothing else without asking**: missing setup (hooks, commitlint, Playwright, CI, ...) is offered as commands and applied only on yes.

Commit `.agents/skills/`, the `.claude/skills` symlink, `skills-lock.json`, `AGENTS.md` and `CLAUDE.md`. In repos set up with the older layout (per-skill links in `.claude/skills/`, a `.grok/skills/` folder), `setup-skills` moves any real skills into `.agents/skills/` (asking on name clashes), replaces `.claude/skills/` with the symlink and removes `.grok/skills/`.

### Update a project

Ask the agent to run `setup-skills` again in the repo. It reruns both `npx skills add ...` commands (new skills) and `npx skills update -p -y` (moves the pin in `skills-lock.json`), then refreshes the managed `AGENTS.md` sections without touching the rest of the file. For the global `new-project`: `npx skills update -g -y`.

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
  B --> I[Impact map: usages, pages, tests]
  I -- "send PR" --> S[ship-pr]
  I --> D{Decision agreed?}
  S --> D
  D -- yes --> DM[domain-modeling: ADR, GLOSSARY.md]
```

`improve-codebase-architecture`, `setup-skills` and `new-project` stay outside the flow and run on request. Image and asset requests go to `add-asset`.

Eli Manrique's preferences it carries (also written into each repo's `AGENTS.md`):

- **Prototypes**: at least 3 options in one page with tabs (overrides the upstream `prototype` skill, which is not edited).
- **Code organization**: by domain; shared code only once two domains use it; no speculative abstractions; `@/` imports, never `../../`.
- **Tests**: every backend file and every component has a spec; reusable components have stories; every page has a Playwright e2e spec with an axe scan; proof screenshots come from those specs; full suite before a PR.
- **Frontend**: [FRONTEND.md](skills/workflow/FRONTEND.md): ui-sdk first, atomic foundation UI in `packages/ui`, typography variants, no `useEffect`, server components with client islands, accessibility, image rules.
- **Regression impact**: before shipping, map changed symbols to usages, pages and tests (diagram + table) and run those specs.
- **Versions**: ask before choosing Node or framework versions; default to latest and Node LTS. Every JS/TS repo has an `.nvmrc`.
- **Comments**: only the non-obvious why; no restating the code, commented-out code, dividers or ticketless `TODO`s; `ship-pr` removes the ones that fail and reports the count; lint blocks the mechanical cases ([ADR 0011](docs/adr/0011-moderate-comments-rule.md)).
- **Commits**: Conventional Commits; hooks are never bypassed: fix the failure and retry.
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

## Layout

```
skills/<name>/SKILL.md      # Part 1 source: one folder per skill, frontmatter name + description
skills/new-project/stacks/  # per-stack commands and requirements
skills/workflow/FRONTEND.md # frontend rules used by workflow and verify
.agents/skills/             # Part 2: installed copy this repo's agents use (never edit)
.claude/skills              # Part 2: symlink to .agents/skills for Claude Code
skills-lock.json            # pins the installed skills
AGENTS.md                   # Part 2: rules for changing this repo (CLAUDE.md imports it)
docs/adr/                   # Part 2: why the skills are the way they are
```

New skills go in `skills/<name>/SKILL.md`: generic, setup as commands + requirements, repo-specific facts in that repo's `AGENTS.md`. Ask an agent here to add them, as above.
