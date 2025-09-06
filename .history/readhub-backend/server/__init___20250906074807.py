# server/__init__.py
import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from .extensions import db
from .routes.auth import auth_bp
# Borrow-by-id lives in routes/borrows.py under a books-prefixed blueprint
from .routes.borrows import borrows_bp, books_bp as books_borrow_bp
# Catalog/listing endpoints live in routes/books.py
from .routes.books import books_bp as books_catalog_bp


def _default_sqlite_uri(app: Flask) -> str:
    instance_dir = os.path.join(app.root_path, "instance")
    os.makedirs(instance_dir, exist_ok=True)
    db_path = os.path.join(instance_dir, "library.db")
    return f"sqlite:///{db_path}"


def create_app() -> Flask:
    app = Flask(__name__)

    db_uri = os.getenv("DATABASE_URL") or _default_sqlite_uri(app)
    app.config.update(
        SQLALCHEMY_DATABASE_URI=db_uri,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JWT_SECRET_KEY=os.getenv("JWT_SECRET_KEY", "dev-secret-change-me"),
        JSON_SORT_KEYS=False,
    )

    db.init_app(app)
    JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}},
         supports_credentials=True)

    @app.get("/")
    def root():
        return "Backend running", 200

    @app.get("/api/health")
    def health():
        return jsonify(ok=True, db=app.config["SQLALCHEMY_DATABASE_URI"]), 200

    # -------- Register all blueprints --------
    app.register_blueprint(auth_bp)            # /api/auth/*
    # /api/books        (GET list, POST create, etc.)
    app.register_blueprint(books_catalog_bp)
    # /api/borrows/*    (my borrows, return)
    app.register_blueprint(borrows_bp)
    # /api/books/<id>/borrow  (borrow action)
    app.register_blueprint(books_borrow_bp)

    # -------- JSON error handlers --------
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

    # -------- Shell context (optional) --------
    @app.shell_context_processor
    def _ctx():
        from server.models.user import User
        from server.models.book import Book
        try:
            from server.models.borrow import Borrow
        except Exception:
            Borrow = None  # type: ignore
        return {"db": db, "User": User, "Book": Book, "Borrow": Borrow}

    return app
