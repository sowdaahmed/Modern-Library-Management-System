# server/__init__.py
import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from server.extensions import db

# ✅ Import blueprints from the routes package
from .routes.auth import auth_bp
# renamed secondary blueprint
from .routes.borrows import borrows_bp, books_borrow_bp
from .routes.books import books_bp                         # regular books CRUD


def _default_sqlite_uri(app: Flask) -> str:
    """
    Build a default SQLite URI at <project>/server/instance/library.db.
    Ensures the 'instance' folder exists so the DB file is actually created.
    """
    instance_dir = os.path.join(app.root_path, "instance")
    os.makedirs(instance_dir, exist_ok=True)
    db_path = os.path.join(instance_dir, "library.db")
    return f"sqlite:///{db_path}"


def create_app() -> Flask:
    app = Flask(__name__)

    # ---------------------------
    # Configuration
    # ---------------------------
    # Prefer DATABASE_URL from env; otherwise use instance/library.db
    db_uri = os.getenv("DATABASE_URL") or _default_sqlite_uri(app)
    app.config.update(
        SQLALCHEMY_DATABASE_URI=db_uri,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JWT_SECRET_KEY=os.getenv("JWT_SECRET_KEY", "dev-secret-change-me"),
        JSON_SORT_KEYS=False,
    )

    # ---------------------------
    # Extensions
    # ---------------------------
    db.init_app(app)
    JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}},
         supports_credentials=True)

    # ---------------------------
    # Health & root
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
    app.register_blueprint(auth_bp)           # /api/auth/*
    app.register_blueprint(books_bp)          # /api/books (CRUD)
    # /api/borrows (includes GET for admin)
    app.register_blueprint(borrows_bp)
    app.register_blueprint(books_borrow_bp)   # /api/books/<int:book_id>/borrow

    # ---------------------------
    # JSON error handlers
    # ---------------------------
    @app.errorhandler(400)
    def _bad_request(e):
        return jsonify(message=getattr(e, "description", "Bad request")), 400

    @app.errorhandler(401)
    def _unauthorized(e):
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
    # Shell context (optional)
    # ---------------------------
    @app.shell_context_processor
    def _ctx():
        # Use absolute imports to keep IDE linters happy.
        from server.models.user import User
        from server.models.book import Book
        try:
            from server.models.borrow import Borrow
        except Exception:
            Borrow = None  # type: ignore
        return {"db": db, "User": User, "Book": Book, "Borrow": Borrow}

    return app
