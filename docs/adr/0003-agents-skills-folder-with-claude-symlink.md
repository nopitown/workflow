# Skills install once into .agents/skills, with a .claude/skills symlink

Every repo gets one real folder, `.agents/skills/` (installed with `npx skills add ... -a codex -y`), read directly by Codex and Grok, and one committed directory symlink `.claude/skills -> ../.agents/skills` for Claude Code, so skills added later appear for every agent without per-skill links. Evidence (2026-12-11): Grok's docs (`~/.grok/docs/user-guide/08-skills.md`) list `.agents/` as a skill root; Claude Code 2.1.339 reads only `.claude/skills/` (`claude import codex` only copies once); in a scratch repo `claude -p` listed a skill that existed only in `.agents/skills/` through the symlink, and git stored the link as mode `120000`.

## Considered Options

- `-a codex -a claude-code -a grok` (per-skill links in `.claude/skills/` and `.grok/skills/`): dropped, three folders to keep in sync and links missing for skills added by hand.
- Global installs replacing `~/.claude/skills` with a symlink: rejected, that folder holds other skills; the global `new-project` install keeps `-a codex -a claude-code`.

## Consequences

Windows needs Developer Mode and `git config core.symlinks true`; otherwise fall back to `-a claude-code`.
