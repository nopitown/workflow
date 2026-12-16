# orders-admin

Backend for the internal orders tool. Rules: `docs/architecture.md`.

## Workflow
<!-- workflow:workflow:start (managed by setup-skills) -->
- Start change/fix/build requests with the `workflow` skill. Rules in this file outside the managed sections, and the conventions this repo already follows, win over the shared skills' defaults.
- Mandatory: CI runs the full suite on every PR; verify what a change can break before calling it done; screenshots for every visual change; Conventional Commits; never bypass git hooks or required checks.
- `ship-pr` for "send PR"; `verify` before claiming done; `add-asset` for images; `domain-modeling` for lasting decisions.
<!-- workflow:workflow:end -->

## Verify
<!-- workflow:verify:start (managed by setup-skills) -->
What to run is chosen per change by the `verify` skill; these are this repo's commands.
- Tests (node:test), all: `npm test` (6 tests)
- Tests, one file: `node --test test/<file>.test.js`
- CI: GitHub Actions, `.github/workflows/ci.yml`, runs `npm test` on every PR
<!-- workflow:verify:end -->
