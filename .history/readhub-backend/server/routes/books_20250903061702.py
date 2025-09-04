# server/routes/books.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import select, or_

from server.extensions import db
from server.models.book import Book
from server.models.user import User

books_bp = Blueprint("books", __name__, url_prefix="/api/books")


def _current_user_and_is_admin():
    ident = get_jwt_identity() or {}
    uid = ident.get("id")
    if not uid:
        return None, False
    u = db.session.get(User, uid)
    return u, bool(u and u.role == "admin")


@books_bp.get("")
def list_books():
    q = (request.args.get("q") or "").strip()
    query = select(Book).order_by(Book.created_at.desc())
    if q:
        like = f"%{q}%"
        query = query.where(
            or_(
                Book.title.ilike(like),
                Book.author.ilike(like),
                Book.isbn.ilike(like),
                Book.category.ilike(like),
            )
        )
    items = db.session.execute(query).scalars().all()
    return jsonify({"books": [b.to_dict() for b in items]}), 200


@books_bp.get("/<int:book_id>")
def get_book(book_id: int):
    b = db.session.get(Book, book_id)
    if not b:
        return jsonify({"message": "Book not found"}), 404
    return jsonify({"book": b.to_dict()}), 200
