"""Phase 0 tests for the app factory, configuration, and health endpoints.

These tests run entirely without a live MySQL server.
"""

from pathlib import Path

import pytest
from sqlalchemy.engine import URL
from sqlalchemy.exc import SQLAlchemyError
from werkzeug.middleware.proxy_fix import ProxyFix

from backend import create_app
from backend.extensions import db
from config.settings import ProductionConfig, build_mysql_url


@pytest.fixture()
def app():
    """Create a Flask test app configured for isolated testing."""
    application = create_app("testing")
    yield application


@pytest.fixture()
def client(app):
    """Provide a Flask test client."""
    return app.test_client()


def test_app_factory_configures_testing_and_frontend_paths(app):
    """Verify create_app loads TestingConfig and points to frontend folders."""
    assert app.config["TESTING"] is True
    assert Path(app.template_folder).parts[-2:] == ("frontend", "templates")
    assert Path(app.static_folder).parts[-2:] == ("frontend", "static")


def test_health_endpoint_returns_ok(client):
    """Verify GET /api/v1/health returns HTTP 200 with standard success envelope."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.get_json() == {
        "success": True,
        "data": {
            "status": "ok",
            "service": "freshbite",
        },
    }


def test_health_db_endpoint_returns_503_on_database_error(app, client, monkeypatch):
    """Verify GET /api/v1/health/db returns 503 with a safe message on failure."""

    def raise_db_error(*args, **kwargs):
        raise SQLAlchemyError("simulated connection failure with internal details")

    monkeypatch.setattr(db.session, "execute", raise_db_error)

    response = client.get("/api/v1/health/db")
    payload = response.get_json()

    assert response.status_code == 503
    assert payload["success"] is False
    assert payload["error"]["code"] == "DATABASE_UNAVAILABLE"
    assert "simulated connection failure" not in payload["error"]["message"]


def test_central_json_error_handlers(client):
    """Verify 404 and 405 responses use the standard JSON error envelope."""
    not_found = client.get("/api/v1/does-not-exist")
    assert not_found.status_code == 404
    assert not_found.get_json()["success"] is False
    assert not_found.get_json()["error"]["code"] == "NOT_FOUND"

    method_not_allowed = client.post("/api/v1/health")
    assert method_not_allowed.status_code == 405
    assert method_not_allowed.get_json()["success"] is False
    assert method_not_allowed.get_json()["error"]["code"] == "METHOD_NOT_ALLOWED"


def test_production_refuses_to_start_without_secret_key(monkeypatch):
    """Verify ProductionConfig raises RuntimeError when SECRET_KEY is missing."""
    monkeypatch.delenv("SECRET_KEY", raising=False)
    monkeypatch.setattr(ProductionConfig, "SECRET_KEY", None)

    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        create_app("production")


def test_build_mysql_url_uses_sqlalchemy_url(monkeypatch):
    """Verify MySQL URL construction uses sqlalchemy.engine.URL with env vars."""
    monkeypatch.setenv("DB_HOST", "db.example.local")
    monkeypatch.setenv("DB_PORT", "3307")
    monkeypatch.setenv("DB_NAME", "freshbite")
    monkeypatch.setenv("DB_USER", "fb_user")
    monkeypatch.setenv("DB_PASSWORD", "s3cr3t@pw")

    url = build_mysql_url()
    assert isinstance(url, URL)
    assert url.drivername == "mysql+pymysql"
    assert url.host == "db.example.local"
    assert url.port == 3307
    assert url.database == "freshbite"
    assert url.username == "fb_user"
    assert url.password == "s3cr3t@pw"


def test_production_app_security_and_no_db_startup(monkeypatch):
    """Verify ProductionConfig enables secure cookies, ProxyFix, and starts without DB."""
    monkeypatch.setenv("SECRET_KEY", "unit-test-production-secret-key")
    for key in ("DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"):
        monkeypatch.delenv(key, raising=False)

    prod_app = create_app("production")
    assert prod_app.config["DEBUG"] is False
    assert prod_app.config["SESSION_COOKIE_SECURE"] is True
    assert prod_app.config["SESSION_COOKIE_HTTPONLY"] is True
    assert prod_app.config["REMEMBER_COOKIE_SECURE"] is True
    assert prod_app.config["PREFERRED_URL_SCHEME"] == "https"
    assert isinstance(prod_app.wsgi_app, ProxyFix)

    prod_client = prod_app.test_client()
    health_res = prod_client.get("/api/v1/health")
    assert health_res.status_code == 200

    db_res = prod_client.get("/api/v1/health/db")
    assert db_res.status_code == 503
    assert db_res.get_json() == {
        "success": False,
        "error": {
            "code": "DATABASE_UNAVAILABLE",
            "message": "Database connection is unavailable.",
        },
    }
