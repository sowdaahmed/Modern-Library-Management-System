from flask import Flask, jsonify
from marshmallow import ValidationError

# Import blueprints
from .books import books_bp


def create_app():
    app = Flask(__name__)

    # --- Register Blueprints ---
    app.register_blueprint(books_bp, url_prefix="/api/books")

    # --- Error Handling ---
    @app.errorhandler(ValidationError)
    def handle_marshmallow_error(err):
        return jsonify({
            "message": "Validation failed",
            "errors": err.messages
        }), 400

    return app
