# Affected tests locally, full suite in CI, PRs stay draft until green

A regression impact map (changed symbols → usages → pages → covering tests) decides what runs locally: the affected tests when the impact is contained and CI covers the PR; the full suite when the impact is high, cannot be traced, the selection is empty, or no CI covers the change. `ship-pr` opens the PR as a draft, watches CI, fixes failures the PR caused at most twice, and marks it ready only when the checks pass, so "ready for review" means CI passed.

## Considered Options

- Full e2e suite locally before every PR, which we had: dropped, it repeats what CI does and dominates the time of small changes.
- Trusting the runner's affected selection alone: rejected, Vitest 5.1 `--changed` selected nothing and exited 0 for a breaking change to a JSON file read with `fs` (seen 2026-12-15). Hence the empty-selection rule.
- Opening the PR as ready and reporting CI afterwards: rejected, reviewers would be asked to look at code that may be red.
