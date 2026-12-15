"""Central JSON error handlers and application exception types."""

from __future__ import annotations

from typing import Any

from flask import Flask, render_template, request
from flask_wtf.csrf import CSRFError
from werkzeug.exceptions import HTTPException

from backend.utils.responses import error_response


class AppError(Exception):
    """Base application exception rendered cleanly as JSON."""

    def __init__(
        self,
        message: str,
        code: str = "APPLICATION_ERROR",
        status_code: int = 400,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details


def _http_error_code(exc: HTTPException) -> str:
    """Convert an HTTPException name into an uppercase error code."""
    name = (exc.name or "HTTP_ERROR").upper()
    return name.replace(" ", "_").replace("-", "_")


def register_error_handlers(app: Flask) -> None:
    """Register global JSON error handlers on the Flask application."""

    @app.errorhandler(AppError)
    def handle_app_error(exc: AppError):
        return error_response(
            code=exc.code,
            message=exc.message,
            status_code=exc.status_code,
            details=exc.details,
        )

    @app.errorhandler(CSRFError)
    def handle_csrf_error(exc: CSRFError):
        return error_response(
            code="CSRF_ERROR",
            message=exc.description or "CSRF validation failed.",
            status_code=400,
        )

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc: HTTPException):
        status_code = exc.code or 500
        if status_code == 404 and not request.path.startswith("/api/"):
            return (
                render_template(
                    "shared/404.html",
                    page_title="404 Page Not Found — FreshBite",
                ),
                404,
            )
        return error_response(
            code=_http_error_code(exc),
            message=exc.description or exc.name or "HTTP error.",
            status_code=status_code,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_error(exc: Exception):
        app.logger.exception("Unhandled server exception: %s", exc)
        return error_response(
            code="INTERNAL_SERVER_ERROR",
            message="An unexpected internal error occurred.",
            status_code=500,
        )
