# Project conventions override shared defaults, except a short mandatory list

The skills resolve how to work in this order: mandatory requirements, the project's explicit rules, conventions detected in the repo, shared defaults. Mandatory and not overridable: CI running the full suite on every PR, verification relevant to each change, screenshots for visual changes, Conventional Commits, no bypassed hooks or required checks, no overwriting project work without asking. Everything else (runner, TDD, Playwright, viewports, axe, Storybook, image pipeline, frontend rules) is a default. `setup-skills` therefore writes only repo facts and the mandatory list into a project's `AGENTS.md`: a default copied there reads as the project's own rule. It audits by default and changes a project only for approved items.

## Considered Options

- Universal testing rules (Playwright as the only browser tool, a spec per page with an axe scan in every repo), which we had: dropped, projects with their own strategy either fought the skills or kept customized copies of them, and a skill update deletes such copies. They remain the defaults for projects with no strategy.
- Making everything overridable: rejected, screenshots and Conventional Commits are wanted in every project regardless of its conventions.
