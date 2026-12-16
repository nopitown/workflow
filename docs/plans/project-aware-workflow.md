# Plan: project-aware workflow

Implements `docs/specs/project-aware-workflow.md`. Deleted in the branch's last commit.

## Steps

1. `workflow` + `FRONTEND.md`: precedence, mandatory/default split, documents by size.
2. `verify`: scope selection, project tooling, reusable evidence, no `git stash`.
3. `ship-pr`: reuse evidence, screenshot gate, draft until CI is green.
4. `setup-skills`: Audit/Apply, overwrite guard, slim managed `AGENTS.md` sections, five-part report.
5. `add-asset`: project pipeline first, no implicit commit.
6. `new-project`: CI requirements and checklist lines, affected pre-push.
7. README, ADRs (replace 0005, 0007, 0008), refresh `.agents/skills/`.
8. `.github/workflows/ci.yml` for this repo.
9. Validate, fix what the runs expose.

## Verification

| Claim | How |
|---|---|
| Frontmatter parses, copies in sync | the two commands in `AGENTS.md` |
| This repo's CI steps work | run each step's script locally, including a failing case |
| Audit writes nothing | agent run in a temp repo, compare a hash of every file (including `.git`) before and after |
| Apply preserves conventions | agent run in a custom-conventions repo, diff |
| Playwright-only is not given Vitest or Storybook | agent run, diff of `package.json` |
| Existing CI provider is kept | agent run in a GitLab CI repo |
| Missing CI is a required gap | agent run in a repo without CI |
| New project gets CI and the pre-push fallback | `new-project` run in an empty temp folder |
| Customized skill survives an update | agent run against an edited installed skill |

## Cannot be verified locally

Draft to ready on a real PR, and the first hosted run of this repo's workflow.
