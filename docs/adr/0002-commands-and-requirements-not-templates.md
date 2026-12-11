# Skills hold commands and requirements, not template files

`new-project` and `setup-skills` run the official generators (create-turbo, create-next-app, TanStack CLI, Nest CLI, uv, storybook init) at the agreed version, read each tool's current docs, configure the result to written requirements, and end with a verification checklist. Stored config files went stale within days (e.g. create-turbo pinning TypeScript 7, which crashed ESLint; Storybook's generated `getAbsolutePath` breaking presets), while requirements plus a checklist fail loudly when a tool changes.

## Considered Options

- Template files copied into each project (`3b1b1c9`): dropped in `a5a5f7b` / `3d52c5f` because they went stale and hid what was actually required.
