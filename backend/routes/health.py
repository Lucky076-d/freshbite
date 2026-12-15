"""Phase 0 health check blueprint.

Exposes only the two required Phase 0 endpoints:
- ``GET /api/v1/health``
- ``GET /api/v1/health/db``
"""

import os

from flask import Blueprint, current_app
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from backend.extensions import db
from backend.utils.responses import error_response, success_response

health_bp = Blueprint("health", __name__, url_prefix="/api/v1")


@health_bp.get("/health")
def health_check():
    """Verify that the Flask application is running."""
    return success_response(
        {
            "status": "ok",
            "service": "freshbite",
        },
        status_code=200,
    )


@health_bp.get("/health/db")
def database_health_check():
    """Verify MySQL connectivity by running ``SELECT 1``."""
    if db.engine.url.drivername.startswith("mysql") and not (
        os.getenv("DB_HOST") or os.getenv("DB_NAME")
    ):
        return error_response(
            code="DATABASE_UNAVAILABLE",
            message="Database connection is unavailable.",
            status_code=503,
        )

    try:
        db.session.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        current_app.logger.warning("Database health check failed: %s", exc)
        db.session.remove()
        return error_response(
            code="DATABASE_UNAVAILABLE",
            message="Database connection is unavailable.",
            status_code=503,
        )

    return success_response(
        {
            "status": "ok",
            "database": "connected",
        },
        status_code=200,
    )
