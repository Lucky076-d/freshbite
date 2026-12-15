"""FreshBite Flask application factory."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from flask import Flask
from werkzeug.middleware.proxy_fix import ProxyFix

from backend.extensions import csrf, db, login_manager
from backend.routes.health import health_bp
from backend.routes.pages import pages_bp
from backend.utils.errors import register_error_handlers
from config.settings import ProductionConfig, get_config

BASE_DIR = Path(__file__).resolve().parent.parent


def create_app(
    config_name: str | None = None,
    config_overrides: dict[str, Any] | None = None,
) -> Flask:
    """Create and configure the FreshBite Flask application instance."""
    config_cls = get_config(config_name)

    app = Flask(
        __name__,
        template_folder=str(BASE_DIR / "frontend" / "templates"),
        static_folder=str(BASE_DIR / "frontend" / "static"),
    )
    app.config.from_object(config_cls)

    if config_overrides:
        app.config.update(config_overrides)

    if config_cls is ProductionConfig and not app.config.get("SECRET_KEY"):
        raise RuntimeError(
            "SECRET_KEY environment variable must be set in production."
        )

    if config_cls is ProductionConfig:
        app.wsgi_app = ProxyFix(
            app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1
        )

    # Initialize extensions
    db.init_app(app)
    login_manager.init_app(app)
    csrf.init_app(app)

    # Register central error handlers and blueprints
    register_error_handlers(app)
    app.register_blueprint(health_bp)
    app.register_blueprint(pages_bp)

    return app
