# server/__init__.py
from flask import Flask
from flask_cors import CORS
from datetime import timedelta
import os
from dotenv import load_dotenv
from pathlib import Path

from server.extensions import db, migrate, jwt


def create_app():
    backend_root = Path(__file__).resolve().parent.parent
    load_dotenv(backend_root / ".env")

    app = Flask(__name__)

    # Database configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(
        "DATABASE_URL", "sqlite:///library.db"
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # JWT configuration
    app.config["JWT_SECRET_KEY"] = os.getenv(
        "JWT_SECRET_KEY", "change-me-dev-please"
    )
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(
        seconds=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", "86400"))
    )

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Enable CORS
    allowed_origins = os.getenv(
        "CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    CORS(
        app,
        resources={r"/api/*": {"origins": allowed_origins}},
        supports_credentials=True,
    )

    # Register blueprints (inside the function, after extensions are ready)
    from .routes.auth import auth_bp
    from .routes.books import books_bp
    from .routes.member_routes import member_bp
    from .routes.transaction_routes import transaction_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(books_bp)
    app.register_blueprint(member_bp)
    app.register_blueprint(transaction_bp)

    # Create tables & seed admin
    with app.app_context():
        from .models.user import User  # noqa
        from .models.book import Book  # noqa
        from .models.member import Member  # noqa
        from .models.transaction import Transaction  # noqa

        db.create_all()

        admin_email = os.getenv("ADMIN_EMAIL")
        admin_password = os.getenv("ADMIN_PASSWORD")
        if admin_email and admin_password:
            _ensure_admin_seed(admin_email, admin_password)

    return app


def _ensure_admin_seed(admin_email: str, admin_password: str) -> None:
    """Ensure an admin user exists, create if missing."""
    from .models.user import User
    from werkzeug.security import generate_password_hash
    from sqlalchemy import select

    existing = db.session.execute(
        select(User).where(User.email == admin_email)
    ).scalar_one_or_none()

    if existing is None:
        new_admin = User(
            name="Admin",
            email=admin_email,
            role="admin",
            password_hash=generate_password_hash(admin_password),
        )
        db.session.add(new_admin)
        db.session.commit()
