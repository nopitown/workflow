from fastapi import FastAPI

from PKG.health.router import router as health_router


def create_app() -> FastAPI:
    app = FastAPI(title="APP")
    app.include_router(health_router)
    return app


app = create_app()
