# Python (uv + FastAPI) overlay

Checked 2026-12-11 with uv 0.13, FastAPI 0.167, Python 3.14.

From the repo root (`<pkg>` is the Python package name, `<app>` the folder; usually the same, snake_case):

```sh
uv init --app --package --no-workspace --vcs none --name <pkg> apps/<app>
cd apps/<app>
uv add "fastapi[standard]"
uv add --dev pytest ruff httpx pyright
```

Then:

1. Copy this folder's `package.json`, `.gitignore`, `src/PKG/*` into `src/<pkg>/`, `tests/`; replace `PKG` with `<pkg>` and `APP` with `<app>` in every copied file. The `package.json` wraps uv so turbo runs `dev`, `lint`, `check-types` (pyright), `test` (pytest) and `build` like any other app.
2. Empty `src/<pkg>/__init__.py` and delete `[project.scripts]` from `pyproject.toml` (uv's hello-world entry point).
3. Append `pyproject.append.toml` to `pyproject.toml`.
4. Assign a port (default 8000+) in the `dev` script.
5. In the root `lefthook.yml`, enable a `ruff-<app>` command (commented example there).
6. In CI keep the `astral-sh/setup-uv` step.

Domains live in `src/<pkg>/<domain>/` (router, service, schemas) with mirrored tests in `tests/<domain>/`.
