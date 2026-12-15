"""Standard JSON response helpers matching the FreshBite API contract."""

from __future__ import annotations

from typing import Any

from flask import Response, jsonify


def success_response(
    data: Any = None,
    status_code: int = 200,
) -> tuple[Response, int]:
    """Return a standardized JSON success envelope."""
    payload: dict[str, Any] = {
        "success": True,
        "data": data if data is not None else {},
    }
    return jsonify(payload), status_code


def error_response(
    code: str,
    message: str,
    status_code: int = 400,
    details: dict[str, Any] | None = None,
) -> tuple[Response, int]:
    """Return a standardized JSON error envelope."""
    error_body: dict[str, Any] = {
        "code": code,
        "message": message,
    }
    if details:
        error_body["details"] = details

    payload: dict[str, Any] = {
        "success": False,
        "error": error_body,
    }
    return jsonify(payload), status_code
