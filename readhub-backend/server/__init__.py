from flask import Flask
from flask_cors import CORS
from datetime import timedelta
import os
from dotenv import load_dotenv
from pathlib import Path

from .extensions import db, migrate, jwt


def create_app():
    # Load .env from the backend folder regardless of CWD
    backend_root = Path(__file__).resolve().parent.parent
    load_dotenv(backend_root / ".env")

    app = Flask(__name__)

    # Database
    database_url = os.getenv("DATABASE_URL", "sqlite:///library.db")
    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # JWT
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "change-me-dev-please")
    access_expires_seconds = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES", "86400"))
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(seconds=access_expires_seconds)

    # Init extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # CORS for API
    allowed_origins = os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

    # Register blueprints
    from .routes.auth import auth_bp
    app.register_blueprint(auth_bp)

    # Create tables and seed admin
    with app.app_context():
        from .models.user import User  # noqa: F401
        db.create_all()

        admin_email = os.getenv("ADMIN_EMAIL")
        admin_password = os.getenv("ADMIN_PASSWORD")
        if admin_email and admin_password:
            _ensure_admin_seed(admin_email, admin_password)

    return app


def _ensure_admin_seed(admin_email: str, admin_password: str) -> None:
    from .models.user import User
    from werkzeug.security import generate_password_hash
    from sqlalchemy import select

    existing = db.session.execute(select(User).where(User.email == admin_email)).scalar_one_or_none()
    if existing is None:
        new_admin = User(
            name="Admin",
            email=admin_email,
            role="admin",
            password_hash=generate_password_hash(admin_password),
        )
        db.session.add(new_admin)
        db.session.commit()
