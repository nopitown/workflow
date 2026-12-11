# Changes ship with a regression impact map

Before saying done or opening a PR, the agent maps each changed symbol (component, hook, util, token, route, shared type) to its usages, the pages and routes that render it, and the specs that cover them, shows it as a mermaid diagram plus a table, and runs those specs; pages with no coverage get a spec. The full e2e suite must pass before `ship-pr` opens the PR. The goal is to catch breakage in pages the change never opened, which specs next to the edited file would miss.
