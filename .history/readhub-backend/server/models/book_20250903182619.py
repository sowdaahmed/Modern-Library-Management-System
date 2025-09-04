from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from server.models.book import Book
from ..extensions import db

books_bp = Blueprint("books", __name__, url_prefix="/api/books")


@books_bp.get("")
@jwt_required(optional=True)
def list_books():
    books = db.session.query(Book).order_by(Book.created_at.desc()).all()
    return jsonify({"books": [b.to_dict() for b in books]}), 200


@books_bp.post("")
@jwt_required()
def create_book():
    data = request.get_json() or {}
    book = Book(
        title=data.get("title", ""),
        author=data.get("author", ""),
        isbn=data.get("isbn", ""),
        category=data.get("category"),
        publisher=data.get("publisher"),
        published_year=data.get("published_year"),
        pages=data.get("pages"),
        language=data.get("language"),
        cover_url=data.get("cover_url"),
        description=data.get("description"),
        copies_total=data.get("copies_total", 1),
        copies_available=data.get("copies_available", 1),
    )
    db.session.add(book)
    db.session.commit()
    return jsonify({"book": book.to_dict()}), 201

# Add PATCH and DELETE routes as needed
