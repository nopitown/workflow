# workflow

Shared agent skills for Claude Code, Codex and Grok. One set of `SKILL.md` files, the same in every repo.

## Principle

- **Skills are generic.** They describe *how* to work (test first, capture proof, ship a PR) and are identical across repos. Do not edit an installed skill to fit one project.
- **Repo facts live in that repo's `AGENTS.md`.** Exact verify commands, how to start the app, how to take screenshots, viewports, upload method, push/approval rules. Skills read them from there.
- `CLAUDE.md` contains `@AGENTS.md`, so Claude reads the same file Codex and Grok read.

## Entry point: `workflow`

Just ask for the change, in English or Spanish ("fix the header", "agrega un filtro"). The [`workflow`](skills/workflow/SKILL.md) skill triggers on plain change/fix/build requests and routes the work through the other skills, reading every command from the repo's `AGENTS.md`:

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

`improve-codebase-architecture` and `setup-skills` stay outside the flow and run only on request.

It also carries the owner's preferences (repeated in each repo's `AGENTS.md` `## Workflow` section):

- **Prototypes**: always at least 3 options, in one page with tabs to switch between them. This overrides the upstream `prototype` skill, which is not edited.
- **Web testing**: Playwright only, installed locally by `setup-skills` (Chromium, mobile 390 + desktop 1440 projects). Every page added or changed gets an e2e spec, proof screenshots come from those specs, and the full suite runs before a PR.
- **Regression impact**: before shipping, map each changed symbol to its usages, pages and covering tests (mermaid diagram + table) and run those specs too.
- **Diagrams**: plans, architecture, flows and explanations come with a diagram (mermaid in markdown, PRs and ADRs; inline visual in chat when supported).

It replaces the per-repo `workflow` skill in v2.nopitown.com, which hardcoded that repo's commands.

## Skills

| Skill | Use it for |
|---|---|
| [`workflow`](skills/workflow/SKILL.md) | Entry point for any change/fix/build request: clarify, plan, build, impact, ship, record. |
| [`setup-skills`](skills/setup-skills/SKILL.md) | Install/update these skills in a repo, scan it, install the upstream skills below, write `## Workflow`, `## Verify` and `## Proof` in `AGENTS.md`, report gaps. |
| [`verify`](skills/verify/SKILL.md) | Testing policy: failing test first for behavior, screenshots at 390px and 1440px for visuals, run Verify commands, report what was not verified. |
| [`ship-pr`](skills/ship-pr/SKILL.md) | "Code review and send PR": review the diff, verify, fix, capture proof, open the PR with a `## Proof` section. |

## Upstream skills (installed, not copied)

`setup-skills` also installs these from [mattpocock/skills](https://github.com/mattpocock/skills). They are never copied into this repo, so `skills-lock.json` pins their commit and `setup-skills` updates them.

| Skill | Why |
|---|---|
| `grill-me` | Interview the owner before starting, for unclear or large requests or when asked. Runs only when named (`/grill-me`, "use grill-me"). |
| `grilling` | The interview itself. Required by `grill-me` and `improve-codebase-architecture`, which call it. |
| `prototype` | Throwaway code to settle a UI or logic question before building. |
| `domain-modeling` | Record agreed decisions: ADRs (`docs/adr/` by default) and `GLOSSARY.md`. `ship-pr` and `verify` point to it. |
| `codebase-design` | Vocabulary and principles for deep modules when improving code. |
| `improve-codebase-architecture` | Architecture review with a report of refactor candidates. Runs only when named. |

`setup-skills` writes a `## Workflow` section in each repo's `AGENTS.md` saying when to use each one.

## Setup (one command per repo)

From the repo root (Node.js 22.20+):

```sh
npx skills add nopitown/workflow --skill '*' -a codex -a claude-code -a grok -y
```

Then ask your agent to **run the `setup-skills` skill**. It scans the repo, writes the managed `## Workflow`, `## Verify` and `## Proof` sections in `AGENTS.md`, installs the upstream skills, creates `CLAUDE.md` if missing, and ends with a gaps report.

Commit `.agents/skills/`, `.claude/skills/`, `.grok/skills/`, `skills-lock.json`, `AGENTS.md` and `CLAUDE.md`.

## Update

Ask the agent to run `setup-skills` again. It reruns both `npx skills add ...` commands (picks up new skills) and `npx skills update -p -y` (moves the pin in `skills-lock.json` to the latest commit), then refreshes the managed `AGENTS.md` sections without touching the rest of the file.

## Where things go

Installed by the [`skills` CLI](https://github.com/vercel-labs/skills) (checked against v1.10.1):

| Agent | Directory | How |
|---|---|---|
| Codex (and other `.agents` readers: Cursor, Gemini CLI, Copilot, OpenCode, ...) | `.agents/skills/<name>/` | real files (canonical copy) |
| Claude Code | `.claude/skills/<name>/` | symlink → `.agents/skills/<name>` |
| Grok Build | `.grok/skills/<name>/` | symlink → `.agents/skills/<name>` |

Where symlinks do not work (e.g. some Windows setups), add `--copy`.

**Verified** (by running the command above against a local checkout of this repo, `skills@1.10.1`): the three directories are created, Claude and Grok get relative symlinks into `.agents/skills`, and `skills-lock.json` records each skill with a content hash. For a GitHub source the CLI docs say the lock also records the `commit`.

Also verified (2026-12-11, `mattpocock/skills` at `26fa27a`): installing upstream skills by name works even though they live in nested folders (`skills/engineering/...`, `skills/productivity/...`), and the lock records `source: mattpocock/skills`, the `commit`, and each `skillPath`.

**Assumed, not verified here**: that Grok Build loads project skills from `.grok/skills/` (taken from the `skills` CLI agent table, not from Grok's own docs), that `npx skills update -p -y` moves the pinned commit forward (CLI docs), and that Grok honours `disable-model-invocation` (Claude does; Codex uses the skills' `agents/openai.yaml`, which sets `allow_implicit_invocation: false`).

## Layout

```
skills/<name>/SKILL.md   # one folder per skill, frontmatter: name + description
```

Add a skill by creating a new folder with a `SKILL.md`; keep it generic and push repo-specific facts into `AGENTS.md` instructions instead.
