from flask import Flask, jsonify
from marshmallow import ValidationError
from .user import User
from .book import Book

# Import extensions
from server.extensions import db

# Import blueprints
from server.routes.auth import auth_bp
from server.routes.books import books_bp


def create_app():
    app = Flask(__name__)

    # --- Config ---
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///library.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    # replace with env var in production
    app.config["SECRET_KEY"] = "super-secret-key"

    # --- Init Extensions ---
    db.init_app(app)

    # --- Error Handling ---
    @app.errorhandler(ValidationError)
    def handle_marshmallow_error(err):
        return jsonify({
            "message": "Validation failed",
            "errors": err.messages
        }), 400  # force 400 instead of 422

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"message": "Resource not found"}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"message": "Internal server error"}), 500

    # --- Register Blueprints ---
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(books_bp, url_prefix="/api/books")

    return app
