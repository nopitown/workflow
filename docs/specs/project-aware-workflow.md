# Spec: project-aware workflow

## Problem

The shared skills state their defaults as universal rules, and `setup-skills` copies them into each project's `AGENTS.md`, where they look like that project's own choices. Projects with other conventions either fight the skills or keep customized copies, which the next update deletes.

## Requirements

1. **Precedence**: mandatory requirements, then the project's explicit rules, then conventions detected in the repo, then shared defaults.
2. **Mandatory in every project, no override**:
   - CI that runs the full applicable suite on every PR (GitHub Actions unless the project has a provider).
   - Verification relevant to the change before claiming done, with an honest report of what was skipped.
   - Screenshot evidence for visual changes. Tool and viewports are configurable; capturing is not.
   - Conventional Commits. A project may add stricter rules, not another format.
   - Hooks and required checks are never bypassed.
   - Project work is never overwritten without asking.
3. **Everything else is a default** a project can override: runner, TDD, unit tests, Storybook, Playwright, viewports, axe, image pipeline, frontend rules, code layout, hook tool, docs locations.
4. **`setup-skills`** has Audit (default for existing projects, writes nothing) and Apply (only approved items). The audit report has five parts: compliant, missing requirements, intentional differences, conflicts, optional improvements.
5. **Verification scope**: affected tests while the impact is contained; the full local suite for high impact, uncertain impact, or when no CI covers it. Results and screenshots are reused while the code they describe has not changed.
6. **Pre-push default**: type check plus affected tests, full suite as the fallback.
7. **Shipping**: the PR opens as a draft, the agent watches CI, fixes failures the PR caused at most twice, and marks it ready only when green. It never merges.
8. **Documents**: none for small work; a plan in chat and the PR for medium work; spec and plan files for large work. The spec is kept, the plan is deleted in the branch's last commit. ADRs only for lasting architectural decisions. Existing project locations win.
9. **This repository has CI**: skill frontmatter, installed copies in sync, commit messages.

## Edge cases

- Affected selection returns no tests for a code or data change (a fixture read at runtime): run the full suite.
- The base ref for affected selection is missing: run the full suite.
- Installed skill differs from its lock hash, or has no recorded hash: stop before any reinstall or update.
- The PR that introduces CI: its own run establishes the checks; the full suite runs locally first.
- CI never starts, times out, or fails for an unrelated reason: stay draft and report.
- Screenshots cannot be captured or uploaded: a visual PR stays draft.
- The project forbids pushing or drafts: the project's shipping restriction wins.

## Out of scope

Changes to any consuming repository.
