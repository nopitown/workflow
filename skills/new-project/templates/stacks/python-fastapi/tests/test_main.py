from fastapi.testclient import TestClient

from PKG.main import create_app


def test_app_mounts_health_router() -> None:
    client = TestClient(create_app())
    assert client.get("/health").status_code == 200


def test_unknown_route_is_404() -> None:
    client = TestClient(create_app())
    assert client.get("/missing").status_code == 404
