# No separate code review skill until an eval shows a gap

`ship-pr` keeps its own short review step, and "review PR 42" works without a dedicated skill. We considered installing `code-review-and-quality` from [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills), which covers much more, and deferred it: in `evals/` the current skills already caught every planted problem, so there was no gap for it to close, and it adds about 3,500 words to each review.

What was measured (2026-12-15, Claude Opus 5.5, Claude Code 2.1.347):

| Case | Planted problems | Result with the current skills |
|---|---|---|
| `ship-pr-coupon`, `review-pr-coupon` | unit mix-up, wrong boundary, duplicate helper, test gap, older bug | 4 of 4 and 5 of 5 runs caught all |
| `ship-pr-late-orders`, `review-pr-late-orders` | missing permission check, test that proves nothing, N+1, no pagination, breaking dependency update, domain logic in `shared`, pass-through wrapper, dead code | 2 of 2 and 3 of 3 runs caught all |

This does not show that Addy's skill is no better: it was never run. The projects are tiny, and Codex and Grok were not tested. It may pay off in a larger codebase, where the agent cannot read everything.

**Reopen this when a review misses something in a real PR.** Turn the miss into an eval case, then compare `ship-pr` with and without the skill.

## Considered Options

- Install it from upstream, unedited, as ADR 0004 does with Matt Pocock's skills: deferred, and the preferred route if this is reopened. `npx skills add addyosmani/agent-skills --skill code-review-and-quality` installs it on its own (tested at `57d90c8`). `ship-pr` would need to override two of its rules: ask before deleting dead code (code the change itself left unused is simply deleted) and split large PRs (only suggested).
- Copy its best ideas into `ship-pr`: rejected, we would maintain our own version of something upstream already maintains.
- Install the whole agent-skills pack: rejected, its spec, TDD, review and ADR skills compete with `workflow`, `verify`, `ship-pr` and `domain-modeling`.
