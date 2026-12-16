# nopitown/workflow

Eli Manrique's project starter and agent workflow: the skills in `skills/` are installed into other repos with the [`skills` CLI](https://github.com/vercel-labs/skills). This repo also uses its own skills to manage itself.

```mermaid
flowchart LR
  SRC["skills/ (source: edit here)"] -->|"npx skills add ./ --skill '*' -a codex -y"| INST[".agents/skills/ (installed copy: never edit)"]
  UP["mattpocock/skills (GitHub)"] -->|"npx skills add mattpocock/skills ..."| INST
  CL[".claude/skills (symlink)"] --> INST
  INST --> A["Codex, Grok, Claude Code in this repo"]
  SRC -->|"push by Eli"| OTHER["other repos via setup-skills / new-project"]
```

## Source vs installed skills

- **Edit `skills/<name>/` only.** That is the source that other repos install.
- `.agents/skills/` is the installed copy the agents in this repo read (`.claude/skills` is a committed symlink to it). Never edit it by hand: changes there are lost on the next refresh and never reach other repos. Upstream skills in it (`grill-me`, `grilling`, `prototype`, `domain-modeling`, `codebase-design`, `improve-codebase-architecture`) are never edited at all; they stay pinned in `skills-lock.json`.
- **Refresh after editing `skills/`** (from the repo root), and commit the refreshed copy in the same commit as the source change:

  ```sh
  npx skills add ./ --skill '*' -a codex -y
  for s in $(ls skills); do diff -rq "skills/$s" ".agents/skills/$s"; done   # no output = in sync
  ```

  A skill deleted from `skills/` is not removed by the refresh: delete `.agents/skills/<name>` too.
- Update upstream skills: `npx skills update -p -y`.

## Changing the skills: question first

Eli Manrique wants requests questioned, not agreed to. Every change request goes through the `grilling` skill **before any edit**.

```mermaid
flowchart TD
  R[Request] --> D{One line only and larger than a small fix?}
  D -- yes --> BD["Ask for a brain dump: vision, must have, don't want, open doubts"]
  D -- no --> G
  BD --> G["grilling: one question at a time, each with a recommendation"]
  G --> P["Proposal with a mermaid diagram"]
  P --> OK{Eli agrees?}
  OK -- no --> G
  OK -- yes --> E["Edit skills/, sync README, refresh .agents/skills"]
  E --> V["Verify in a scratch repo"]
  V --> C["Conventional commit, hooks never bypassed"]
  C --> ADR["Record the decision in docs/adr/ (domain-modeling)"]
  ADR --> STOP["Stop: Eli reviews and pushes"]
```

1. **Brain dump first** when a larger request arrives as one line: ask Eli for the vision, the must-haves, what they don't want, and open doubts before the first question.
2. **Grill, one question at a time** (this overrides the `grilling` skill's numbered rounds): each question comes with your recommended answer and why. Always probe:
   - What problem does it solve, and for whom (this repo, every project, one project)?
   - Does it conflict with or duplicate an existing rule or skill? List the ones it touches (search `skills/`, `README.md` and `docs/adr/`).
   - Which skills, README sections and verification checks does it change?
   - Is it a fact or an assumption? Facts about tools (flags, versions, file names, behavior) are tested in a scratch repo or read from current docs, never taken from memory.
   - Does it belong in a generic skill (true for every repo) or in one repo's `AGENTS.md`?
   - Can it be a command plus a requirement instead of a stored file (ADR 0002)?
3. **Push back** when a request contradicts an earlier decision: name the ADR or rule, say what would change, and ask whether to supersede it. Do not quietly apply both.
4. **Explain proposals with a mermaid diagram**: Eli learns best from diagrams.
5. **After agreement**:
   - Edit `skills/`, keep `README.md` in sync, refresh `.agents/skills/`.
   - Verify in a scratch repo under the session scratchpad or `/tmp`, never in a real project. Run what the change claims (installs, generators, builds, `claude -p` / `codex exec` for discovery) and report the evidence.
   - Every `SKILL.md` frontmatter still parses: `for f in skills/*/SKILL.md; do ruby -ryaml -e 'YAML.load(File.read(ARGV[0]).split("---")[1])' "$f" || echo "BROKEN $f"; done` (an unquoted `: ` in a description hides the skill).
   - Conventional Commits (`feat(setup-skills): ...`, `docs(readme): ...`), small and focused. Never bypass hooks (`--no-verify`, `HUSKY=0`, `LEFTHOOK=0`); fix the cause and retry.
   - **Never push and never open a PR**: Eli reviews and pushes.
   - Never touch uncommitted edits that are not yours: commit around them (`git diff > patch`, restore, commit, `git apply` the patch back) and say so.
6. **Record agreed decisions** with the `domain-modeling` skill in `docs/adr/` when they meet its bar (hard to reverse, surprising, a real trade-off). When a decision changes, write the new ADR and delete the old one, as the ADR format says.

## Skill writing rules

- Skills hold **commands and requirements, not template files** (ADR 0002). Each tool fact that was checked carries a date ("seen 2026-12-11").
- Say "Eli Manrique", never "the owner".
- Generic skills stay generic; anything true for one project goes in that project's `AGENTS.md`.
- Every skill change that affects what a new project gets also updates `new-project`'s verification checklist; every rule `setup-skills` should check also lands in its audit (what it detects and which report section it goes in).

## Decisions

See [`docs/adr/`](docs/adr/). Read the relevant ADRs before proposing a change that touches them.
