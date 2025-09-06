

# server/__init__.py
import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

# Your app extensions (make sure server/extensions.py defines db = SQLAlchemy())
from .extensions import db

# Optional: Flask-Migrate if you use it (safe to import; skipped if not installed)
try:
    from flask_migrate import Migrate  # type: ignore
    _HAS_MIGRATE = True
except Exception:  # pragma: no cover
    Migrate = None  # type: ignore
    _HAS_MIGRATE = False

# Blueprints
from .routes.auth import auth_bp
from .routes.borrows import borrows_bp, books_bp  # /api/borrows/* and /api/books/<id>/borrow


def create_app() -> Flask:
    app = Flask(__name__)

    # ---------------------------
    # Configuration
    # ---------------------------
    app.config.update(
        SQLALCHEMY_DATABASE_URI=os.getenv("DATABASE_URL", "sqlite:///app.db"),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JWT_SECRET_KEY=os.getenv("JWT_SECRET_KEY", "dev-secret-change-me"),
        JSON_SORT_KEYS=False,  # keep JSON keys in insertion order (friendlier)
    )

    # ---------------------------
    # Extensions
    # ---------------------------
    db.init_app(app)
    jwt = JWTManager(app)  # noqa: F841 (kept for side-effects/registration)

    # CORS for frontend (Vite proxy -> /api)
    CORS(
        app,
        resources={r"/api/*": {"origins": "*"}},
        supports_credentials=True,
    )

    # Optional migrations
    if _HAS_MIGRATE:
        Migrate(app, db)

    # ---------------------------
    # Health & root endpoints
    # ---------------------------
    @app.get("/")
    def root():
        return "Backend running", 200

    @app.get("/api/health")
    def health():
        return jsonify(ok=True), 200

    # ---------------------------
    # Blueprints
    # ---------------------------
    app.register_blueprint(auth_bp)     # /api/auth/*
    app.register_blueprint(borrows_bp)  # /api/borrows (POST, PATCH, GET /me)
    app.register_blueprint(books_bp)    # /api/books/<int:book_id>/borrow

    # ---------------------------
    # JSON error handlers (nice messages for the frontend)
    # ---------------------------
    @app.errorhandler(400)
    def _bad_request(e):
        return jsonify(message=getattr(e, "description", "Bad request")), 400

    @app.errorhandler(401)
    def _unauth(e):
        return jsonify(message="Unauthorized"), 401

    @app.errorhandler(403)
    def _forbidden(e):
        return jsonify(message="Forbidden"), 403

    @app.errorhandler(404)
    def _not_found(e):
        return jsonify(message="Not found"), 404

    @app.errorhandler(500)
    def _server_error(e):
        return jsonify(message="Internal server error"), 500

    # ---------------------------
    # Shell context (optional nicety)
    # ---------------------------
    @app.shell_context_processor
    def _ctx():
        # lazy import to avoid circulars on startup
        from .models.user import User  # noqa: WPS433
        from .models.book import Book  # noqa: WPS433
        try:
            from .models.borrow import Borrow  # noqa: WPS433
        except Exception:
            Borrow = None  # type: ignore
        return {"db": db, "User": User, "Book": Book, "Borrow": Borrow}

    return app
