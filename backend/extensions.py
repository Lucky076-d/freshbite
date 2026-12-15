"""Shared Flask extensions initialized without binding to a specific app.

Extensions are attached inside ``backend.create_app()`` so the application
factory pattern works cleanly across development, testing, and production.
"""

from flask_login import LoginManager
from flask_sqlalchemy import SQLAlchemy
from flask_wtf.csrf import CSRFProtect

db = SQLAlchemy()
login_manager = LoginManager()
csrf = CSRFProtect()


@login_manager.user_loader
def load_user(user_id: str):
    """Placeholder user loader for Flask-Login.

    Phase 2 will query the ``users`` SQLAlchemy model by ``user_id``.
    """
    return None
