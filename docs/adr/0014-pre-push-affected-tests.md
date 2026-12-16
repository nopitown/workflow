# Git hooks with lefthook; pre-push runs type check and affected tests

New JS/TS projects use lefthook: pre-commit runs Prettier and ESLint `--fix` on staged files (`stage_fixed: true`, one ESLint command per app root), commit-msg runs commitlint with `@commitlint/config-conventional`, and pre-push runs the type check plus the tests of the affected packages, falling back to the full suite when the base ref is missing or the selection is empty. Agents never bypass hooks. Eli Manrique prefers lefthook because it is configured by a single `lefthook.yml`, while husky adds a tracked `.husky/` directory. Existing repos keep their hook tool and hooks unless a change is approved.

## Considered Options

- Full unit suite on pre-push, which we had: dropped, every PR starts with a push, so it made the full suite unconditional again and got slower as projects grew. CI runs it.
- Type check only on pre-push: rejected, a broken unit test would cost a CI round trip to find.
