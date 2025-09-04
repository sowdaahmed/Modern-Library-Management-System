# server/__init__.py
from flask import Flask, jsonify
from marshmallow import ValidationError

# Import extensions (db, migrate, jwt, etc.)
from server.extensions import db

# Import blueprints
from server.extensions import db
from .user import User
from .book import Book


def create_app():
    app = Flask(__name__)

    # --- Config ---
    # You can load config from environment or a config file
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///library.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    # replace with env var in production
    app.config["SECRET_KEY"] = "super-secret-key"

    # --- Init Extensions ---
    db.init_app(app)

    # --- Register Blueprints ---
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(books_bp, url_prefix="/api/books")

    # --- Error Handling ---
    @app.errorhandler(ValidationError)
    def handle_marshmallow_error(err):
        return jsonify({
            "message": "Validation failed",
            "errors": err.messages
        }), 400

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"message": "Resource not found"}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"message": "Internal server error"}), 500

    return app
