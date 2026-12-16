---
name: workflow
description: Default flow for any request to change, fix, build, add, refactor, explore or design something in this project, including plain natural-language requests in English or Spanish with no skill named ("fix the header", "add a filter", "change this page", "arregla el menú", "agrega un botón", "cambia el diseño", "haz que..."). Also use when explaining a plan or how something works, or recording an agreed decision. Routes the work through clarify, plan, build, impact, ship and record, using the repo's AGENTS.md for commands.
---

# Workflow

Entry point for work in a project. Read the repo's `AGENTS.md` first: its `## Workflow`, `## Verify` and `## Proof` sections hold this repo's commands and rules. **Never hardcode or guess commands; use the ones in `AGENTS.md`.** If those sections are missing, say so and suggest the `setup-skills` skill.

Use only the steps the request needs. If a named skill is not installed, do that step directly following its intent.

## Whose rule wins

These skills are shared by projects that work differently. For any question of how to work, take the first answer that exists:

1. **Mandatory requirements** (below). No project rule overrides them.
2. **The project's explicit rules**: `AGENTS.md` / `CLAUDE.md`, `CONTRIBUTING.md`, the PR template, or what Eli Manrique says in the session.
3. **Conventions detected in the repo**: the test runner it uses, where its tests and docs live, its viewports, image pipeline, package manager, CI provider. An established convention counts even when nobody wrote it down.
4. **Shared defaults** from these skills, only when 1-3 are silent.

**Mandatory in every project:**

- CI runs the full applicable suite on every PR (GitHub Actions unless the project has another provider).
- Verification relevant to the change before saying done, and a report of what was skipped and why.
- Screenshot evidence for every visual change. The project chooses the tool and viewports, not whether to capture.
- Conventional Commits. A project can add stricter rules (required scopes, ticket ids), not another format.
- Git hooks and required checks are never bypassed.
- A project's files and customizations are never overwritten without asking.

**Everything else these skills say is a default**: test runner, TDD, unit tests, Storybook, Playwright, viewports, axe scans, spec-per-file coverage, image pipeline, frontend rules, code layout, hook tool, docs locations. Do not add a tool, dependency or second config to an existing project to satisfy a default. If a default looks worth adopting, suggest it and let Eli Manrique decide.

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

## 1. Clarify

Read the relevant code and docs first. Know the problem, whether the change solves it, and how it will be verified.

- **Small and clear**: go straight to Build. Do not interview.
- **Unclear or large** (several valid designs, cross-cutting, risky, vague goal): use the `grilling` skill to settle decisions before building. Ask only what the repo cannot answer, give a recommended answer for each question. (`grill-me` is the same interview but runs only when Eli Manrique names it, e.g. `/grill-me`.)
- **Unsure how a UI or logic should look or feel**: use the `prototype` skill, with the overrides below. An exploration-only request ends with the comparison and the chosen option.

### Prototype overrides (Eli Manrique's preference; these win over the prototype skill)

- Always build **at least 3 options**.
- Put all options in **one page with tabs** to switch between them. Not separate pages or routes, not one after another on a long page.
- Label each tab with a short name and one line on its trade-off. Use the project's existing components and tokens where possible.
- Keep it throwaway and out of production, as the prototype skill says.

## 2. Plan

Write down as much as the size of the change needs:

```mermaid
flowchart TD
  R[Change] --> S{How big?}
  S -->|small and clear| N[No documents]
  S -->|medium, approach is obvious| P[Plan in chat, then in the PR body]
  S -->|large or unclear| F[Spec file + Plan file, agreed before building]
  S -.->|lasting architectural decision| A[ADR]
```

- **Spec**: what we are building. Requirements, scope, edge cases. Committed and kept (default `docs/specs/<slug>.md`).
- **Plan**: how we will implement and verify it. Links to the spec instead of repeating it. Committed while building and deleted in the branch's last commit, since it goes stale once the code exists (default `docs/plans/<slug>.md`).
- **ADR**: why a lasting architectural decision was made, with alternatives and trade-offs. Not for requirements or steps.
- If the project already keeps any of these somewhere (`specs/`, `rfcs/`, an issue tracker) or has its own lifecycle for them, use that.

How to shape the change, unless the project organizes code differently:

- If the change alters module structure (new modules, moved responsibilities, new seams or interfaces), use the `codebase-design` skill to shape it.
- **Organize by domain**, not by technical type: `features/<domain>/` (or `src/<domain>/` in a backend) holds that domain's components, routes/handlers, services, types and tests.
- **Extract shared code only when it pays off**: when at least two domains actually use it and sharing makes future changes easier. No speculative abstractions, generic helpers "for later", or layers with one implementation. `codebase-design` vocabulary applies: prefer deep modules with small interfaces.
- **In a monorepo that has `packages/ui`**, a new generic, domain-free component goes there; tokens go in `packages/tailwind-config`; lint and tsconfig changes go in the shared config packages. See FRONTEND.md.
- For anything beyond a small change, show the plan **with a diagram** (see Diagrams) before building.

## 3. Build

Requests to add an image, logo, icon or other static asset ("add this image", "agrega esta imagen") go to the `add-asset` skill.

UI work follows the project's frontend conventions, and [FRONTEND.md](FRONTEND.md) where the project is silent.

Follow the `verify` skill for how to test: it picks the tests from the project's own strategy and the change's impact, and decides when the full suite is needed locally and when it is left to CI. Visual changes always get screenshots, looked at before reporting.

### Comments (moderate rule, ADR 0011)

- Comment only the non-obvious **why**: a constraint, a trade-off, or a workaround for an external bug with a link to it.
- Never comment what the code already says. No commented-out code, no section dividers, no `TODO` without a ticket.
- When touching code, delete nearby comments that no longer add value.
- Fix the cause instead of writing a comment that explains a workaround.
- A comment like "do not remove", "do not change" or "ask X first" is a constraint the code does not enforce: offer to encode it in a type, a test or a lint rule and then delete the comment. Ask Eli Manrique before encoding it.
- Lint enforces the mechanical part where the repo has it (`@ts-expect-error` with a description instead of `@ts-ignore`, `eslint-disable` only with a `-- reason`, no unused disables, no commented-out code); the rest is checked in review (`ship-pr`).

Before adding a framework, tool or major dependency, or changing the Node version, ask whether there is a version preference; recommend the latest (Node: current LTS) unless the repo already pins a major it must match. Every JS/TS repo has a root `.nvmrc`; keep `engines.node` and CI in line with it.

Follow the request's authorization for commits, pushes and other external actions. Commits use Conventional Commits (`type(scope): summary`, e.g. `feat(cart): add empty state`, `fix(auth): handle expired token`; types: feat, fix, refactor, test, docs, style, perf, build, ci, chore). Never skip git hooks (lefthook, husky, pre-commit, ...): no `--no-verify`, `-n`, `HUSKY=0`, `LEFTHOOK=0` or similar. If lefthook, husky or commitlint rejects a commit, read the failure, fix the cause (lint, format, types, tests, message format) and retry; repeat until it passes. If the fix needs changes outside the task's scope, stop and report instead.

## 4. Impact

Before shipping or saying done, follow the `verify` skill's regression impact step: for each changed component, function, hook, util, style token, API route or shared type, find where it is used (including re-exports and components that render it through others), map that to pages/routes and to the tests that cover them, and show the **Impact map** (mermaid diagram + short table). The map decides what runs: the affected tests, or the full suite when the impact is high or cannot be traced.

## 5. Ship

When Eli Manrique says "send PR", "code review and send PR", "ship it", "manda el PR" or similar, use the `ship-pr` skill.

## 6. Record

When a lasting decision is agreed, use the `domain-modeling` skill: an ADR for an architectural decision, in the decisions folder the project uses (default `docs/adr/`), and terms in `GLOSSARY.md`. Product requirements belong in the spec, not in an ADR. Include a diagram in the ADR when it describes a flow or structure. If the rationale is unclear, ask before writing it as agreed.

## Outside the flow

Only when Eli Manrique asks:

- `improve-codebase-architecture`: architecture review (runs only when named).
- `setup-skills`: install/update skills and refresh `AGENTS.md`.

## Diagrams (Eli Manrique's preference)

Eli Manrique is very visual and learns best from diagrams of workflows. Whenever you explain a plan, an architecture, a flow, or how something works:

- Include a diagram: a `mermaid` block in markdown, PRs and ADRs (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram` as fits).
- In chat, show an inline visual when the agent supports it; otherwise a mermaid block.
- Keep it small: the changed or explained path only, using real names from the code.
- PR descriptions include a small diagram of the changed flow when the change involves a flow.
