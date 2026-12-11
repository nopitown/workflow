# <Project name>

<One paragraph: what this project is and who uses it.>

## Layout

```mermaid
flowchart LR
  subgraph apps
    A1[apps/<name>: <stack>]
  end
  subgraph packages
    P1[packages/typescript-config]
    P2[packages/eslint-config]
  end
  A1 --> P1
  A1 --> P2
```

- Code is organized by domain: `src/features/<domain>/` holds that domain's routes/components/services and their specs. `src/shared/` (or a `packages/*` package) only for code at least two domains actually use.
- Package manager: npm workspaces + Turborepo. Run tasks from the root (`npm run test`) or for one app (`npx turbo run test --filter=<name>`).

<!-- setup-skills writes the managed ## Workflow, ## Verify and ## Proof sections below. -->
