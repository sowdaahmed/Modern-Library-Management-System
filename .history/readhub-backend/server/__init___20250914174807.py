import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from server.extensions import db

# Import blueprints directly from their modules
from .routes.auth import auth_bp
from .routes.books import books_bp
from .routes.borrows import borrows_bp, books_borrow_bp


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
    app.register_blueprint(borrows_bp)        # /api/borrows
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
        from server.models.user import User
        from server.models.book import Book
        try:
            from server.models.borrow import Borrow
        except Exception:
            Borrow = None  # type: ignore
        return {"db": db, "User": User, "Book": Book, "Borrow": Borrow}

    return app


(backend) moonlover@DESKTOP-RGJ2CEE: ~/Development/Modern-Library-Management-System/readhub-backend$ python3 run.py
Traceback(most recent call last):
  File "/home/moonlover/Development/Modern-Library-Management-System/readhub-backend/run.py", line 4, in <module >
  from server import create_app
  File "/home/moonlover/Development/Modern-Library-Management-System/readhub-backend/server/__init__.py", line 9, in <module >
  from .routes.auth import auth_bp
  File "/home/moonlover/Development/Modern-Library-Management-System/readhub-backend/server/routes/__init__.py", line 9, in <module >
  from .borrows import borrows_bp, books_bp
ImportError: cannot import name 'books_bp' from 'server.routes.borrows' (/home/moonlover/Development/Modern-Library-Management-System/readhub-backend/server/routes/borrows.py). Did you mean: 'borrows_bp'?
(backend) moonlover@DESKTOP-RGJ2CEE: ~/Development/Modern-Library-Management-System/readhub-backend$