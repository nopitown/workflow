# Python (uv + FastAPI)

Generator (from the repo root; read `uv init --help` and the FastAPI docs first). `<pkg>` is the snake_case package name:

```sh
uv init --app --package --no-workspace --vcs none --name <pkg> apps/<app>
cd apps/<app>
uv add "fastapi[standard]"
uv add --dev pytest ruff httpx pyright
```

Requirements:

- Remove uv's hello-world entry point (`[project.scripts]` and the `main()` in `__init__.py`).
- An app factory in `src/<pkg>/main.py` that includes one router per domain (`src/<pkg>/<domain>/router.py`, service, schemas).
- `pyproject.toml`: pytest `testpaths = ["tests"]`; ruff lint rules at least `E, F, I, B, UP, SIM`; pyright over `src` and `tests` using `.venv`.
- `package.json` (name `<app>`, private) whose scripts wrap uv so turbo treats it like any app: `dev` (`uv run fastapi dev src/<pkg>/main.py --port <port>`), `build` (`uv build`), `lint` (`ruff check` + `ruff format --check`), `format`, `check-types` (`pyright`), `test` (`pytest`).
- `.gitignore` for `.venv/`, `__pycache__/`, `dist/`, `.pytest_cache/`, `.ruff_cache/`.
- Tests mirror the code in `tests/<domain>/test_<module>.py`; every router, service and util has one (use `fastapi.testclient.TestClient`).
- Root `lefthook.yml` gets a `ruff-<app>` pre-commit command; CI adds `astral-sh/setup-uv`.
