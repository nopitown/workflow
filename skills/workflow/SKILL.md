---
name: workflow
description: Default flow for any request to change, fix, build, add, refactor, explore or design something in this project, including plain natural-language requests in English or Spanish with no skill named ("fix the header", "add a filter", "change this page", "arregla el menú", "agrega un botón", "cambia el diseño", "haz que..."). Also use when explaining a plan or how something works, or recording an agreed decision. Routes the work through clarify, plan, build, impact, ship and record, using the repo's AGENTS.md for commands.
---

# Workflow

Entry point for work in a project. Read the repo's `AGENTS.md` first: its `## Workflow`, `## Verify` and `## Proof` sections hold this repo's commands and rules. **Never hardcode or guess commands; use the ones in `AGENTS.md`.** If those sections are missing, say so and suggest the `setup-skills` skill.

Use only the steps the request needs. If a named skill is not installed, do that step directly following its intent.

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

- If the change alters module structure (new modules, moved responsibilities, new seams or interfaces), use the `codebase-design` skill to shape it.
- **Organize by domain**, not by technical type: `features/<domain>/` (or `src/<domain>/` in a backend) holds that domain's components, routes/handlers, services, types and specs. No top-level `components/`, `services/`, `utils/` buckets for domain code.
- **Extract shared code only when it pays off**: move code to a shared module (`src/shared/`, or a `packages/*` package in a monorepo) only when at least two domains actually use it and sharing makes future changes easier. Until then, keep it in its domain. No speculative abstractions, generic helpers "for later", or layers with one implementation. `codebase-design` vocabulary applies: prefer deep modules with small interfaces.
- **Foundation UI is the exception**: in a monorepo, a new generic, domain-free component (button, field, dialog, card, layout primitive) goes straight into `packages/ui/src/{atoms,molecules,organisms}` with its Vitest spec and Storybook story beside it, even if one app uses it; apps import it per component (`@repo/ui/atoms/button`). Domain components stay in the app's domain folder. Design tokens go in `packages/tailwind-config`; lint and tsconfig changes go in `packages/eslint-config` / `packages/typescript-config`, not in one app. See FRONTEND.md.
- For anything beyond a small change, state the plan briefly **with a diagram** (see Diagrams) before building.

## 3. Build

Requests to add an image, logo, icon or other static asset ("add this image", "agrega esta imagen") go to the `add-asset` skill.

UI work follows [FRONTEND.md](FRONTEND.md) (components, typography variants, no `useEffect`, server components with client islands, accessibility, images, `@/` imports).

Follow the `verify` skill:

- Behavior change: failing test first, then the code.
- Every backend file (service, controller/route, handler, util) has a spec (Vitest for TS, pytest for Python); every frontend component has a Vitest + Testing Library spec; reusable components have Storybook stories for their states.
- Web page added, changed or removed: create, update or delete its Playwright e2e spec (renders, key content and navigation, main interactions, both viewports). Playwright is the only browser tool.
- Visual change: proof screenshots at 390px and 1440px (plus any viewports in `AGENTS.md`) taken by those specs, looked at before reporting.
- While working, run only the affected specs; run the full e2e suite before shipping.
- Run every `## Verify` command from `AGENTS.md` before saying done; report what was not verified.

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

Before shipping or saying done, follow the `verify` skill's regression impact step: for each changed component, function, hook, util, style token, API route or shared type, find where it is used (including re-exports and components that render it through others), map that to pages/routes and to the unit and e2e specs that cover them, and show the **Impact map** (mermaid diagram + short table). Run those affected specs too, and add or update specs for affected pages with no coverage.

## 5. Ship

When Eli Manrique says "send PR", "code review and send PR", "ship it", "manda el PR" or similar, use the `ship-pr` skill.

## 6. Record

When a decision is agreed (architecture trade-off, product rule, domain term), use the `domain-modeling` skill: ADR in the decisions folder named in `AGENTS.md` (default `docs/adr/`), terms in `GLOSSARY.md`. Include a diagram in the ADR when it describes a flow or structure. If the rationale is unclear, ask before writing it as agreed.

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
