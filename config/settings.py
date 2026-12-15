"""Application configuration classes loaded from environment variables.

Phase 0 setup:
- Loads environment variables via python-dotenv.
- Builds the MySQL SQLAlchemy URI safely with ``sqlalchemy.engine.URL.create``.
- Refuses to start in production without ``SECRET_KEY``.
"""

from __future__ import annotations

import os
import secrets
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy.engine import URL

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _parse_bool(value: str | None, default: bool = False) -> bool:
    """Convert an environment string to a boolean."""
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _parse_port(value: str | None, default: int = 3306) -> int:
    """Parse DB_PORT safely, falling back to the default MySQL port."""
    if not value or not value.strip():
        return default
    try:
        return int(value.strip())
    except ValueError as exc:
        raise ValueError(f"Invalid DB_PORT value: {value!r}") from exc


def build_mysql_url() -> URL:
    """Build a MySQL connection URL safely without string interpolation."""
    return URL.create(
        drivername="mysql+pymysql",
        username=os.getenv("DB_USER") or None,
        password=os.getenv("DB_PASSWORD") or None,
        host=os.getenv("DB_HOST") or "localhost",
        port=_parse_port(os.getenv("DB_PORT"), default=3306),
        database=os.getenv("DB_NAME") or None,
        query={"charset": "utf8mb4"},
    )


class BaseConfig:
    """Shared defaults across all environments."""

    SECRET_KEY: str | None = os.getenv("SECRET_KEY") or None
    DEBUG: bool = _parse_bool(os.getenv("FLASK_DEBUG"), default=False)
    TESTING: bool = False

    # City selection comes from environment/DB, never hard-coded in app logic.
    DEFAULT_CITY_SLUG: str | None = os.getenv("DEFAULT_CITY_SLUG") or None

    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False
    SQLALCHEMY_ENGINE_OPTIONS: dict[str, object] = {
        "pool_pre_ping": True,
    }

    WTF_CSRF_ENABLED: bool = True
    JSON_SORT_KEYS: bool = False

    @classmethod
    def validate(cls) -> None:
        """Hook for environment-specific startup checks."""
        return None


class DevelopmentConfig(BaseConfig):
    """Local development configuration."""

    DEBUG: bool = _parse_bool(os.getenv("FLASK_DEBUG"), default=True)
    SECRET_KEY: str = os.getenv("SECRET_KEY") or secrets.token_hex(32)
    SQLALCHEMY_DATABASE_URI: URL | str = build_mysql_url()
    SQLALCHEMY_ENGINE_OPTIONS: dict[str, object] = {
        **BaseConfig.SQLALCHEMY_ENGINE_OPTIONS,
        "connect_args": {"connect_timeout": 5},
    }


class TestingConfig(BaseConfig):
    """Automated test configuration (runs without a live MySQL server by default)."""

    TESTING: bool = True
    DEBUG: bool = False
    WTF_CSRF_ENABLED: bool = False
    SECRET_KEY: str = os.getenv("SECRET_KEY") or "test-secret-key"
    SQLALCHEMY_DATABASE_URI: URL | str = os.getenv(
        "TEST_DATABASE_URI",
        "sqlite:///:memory:",
    )


class ProductionConfig(BaseConfig):
    """Production configuration with strict secret enforcement."""

    DEBUG: bool = False
    PREFERRED_URL_SCHEME: str = "https"
    SESSION_COOKIE_SECURE: bool = True
    SESSION_COOKIE_HTTPONLY: bool = True
    SESSION_COOKIE_SAMESITE: str = "Lax"
    REMEMBER_COOKIE_SECURE: bool = True
    REMEMBER_COOKIE_HTTPONLY: bool = True
    WTF_CSRF_SSL_STRICT: bool = True
    SQLALCHEMY_DATABASE_URI: URL | str = build_mysql_url()
    SQLALCHEMY_ENGINE_OPTIONS: dict[str, object] = {
        **BaseConfig.SQLALCHEMY_ENGINE_OPTIONS,
        "connect_args": {"connect_timeout": 5},
    }

    @classmethod
    def validate(cls) -> None:
        """Refuse to start in production if SECRET_KEY is missing."""
        secret = os.getenv("SECRET_KEY") or cls.SECRET_KEY
        if not secret or not str(secret).strip():
            raise RuntimeError(
                "SECRET_KEY environment variable must be set in production."
            )


CONFIG_MAP: dict[str, type[BaseConfig]] = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(env_name: str | None = None) -> type[BaseConfig]:
    """Return the configuration class for the requested environment name."""
    name = (
        env_name
        or os.getenv("FLASK_ENV")
        or os.getenv("APP_ENV")
        or "development"
    ).strip().lower()

    if name not in CONFIG_MAP:
        valid = ", ".join(sorted(CONFIG_MAP))
        raise ValueError(f"Unknown configuration {name!r}. Expected one of: {valid}")

    config_cls = CONFIG_MAP[name]
    config_cls.validate()
    return config_cls
