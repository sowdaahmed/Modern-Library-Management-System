from flask import Flask, jsonify
from marshmallow import ValidationError


def create_app():
    app = Flask(__name__)
    # ... your existing setup (db.init_app, jwt, blueprints, etc.)

    @app.errorhandler(ValidationError)
    def handle_marshmallow_error(err):
        return jsonify({
            "message": "Validation failed",
            "errors": err.messages
        }), 400  # send 400 instead of 422

    return app
