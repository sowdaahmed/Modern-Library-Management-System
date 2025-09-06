# server/routes/__init__.py
from .auth import auth_bp
from .borrows import borrows_bp, books_bp

__all__ = ["auth_bp", "borrows_bp", "books_bp"]
