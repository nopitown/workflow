from fastapi import FastAPI
from fastapi.testclient import TestClient

from PKG.health.router import router


def test_read_health_returns_ok() -> None:
    app = FastAPI()
    app.include_router(router)
    response = TestClient(app).get("/health")
    assert response.json() == {"status": "ok"}
