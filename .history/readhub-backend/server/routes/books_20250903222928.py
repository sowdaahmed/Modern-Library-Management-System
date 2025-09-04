# server/routes/books.py

from flask import Blueprint, request, jsonify
from sqlalchemy.exc import SQLAlchemyError

from server.extensions import db
from server.models.book import Book
from server.schemas import BookCreateSchema

books_bp = Blueprint("books", __name__)
create_schema = BookCreateSchema()


@books_bp.route("", methods=["POST"])
def create_book():
    """Create a new book entry"""
    payload = request.get_json()
    print("Incoming payload:", payload)  # Debugging

    # Validate input
    data = create_schema.load(payload)

    try:
        book = Book(**data)
        db.session.add(book)
        db.session.commit()
    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

    return jsonify({
        "message": "Book created successfully",
        "book": {
            "id": book.id,
            "isbn": book.isbn,
            "title": book.title,
            "author": book.author,
            "category": book.category,
            "publisher": book.publisher,
            "published_year": book.published_year,
            "pages": book.pages,
            "language": book.language,
            "cover_url": book.cover_url,
            "description": book.description,
            "copies_total": book.copies_total,
            "copies_available": book.copies_available
        }
    }), 201


@books_bp.route("", methods=["GET"])
def get_books():
    """Fetch all books"""
    books = Book.query.all()
    results = [
        {
            "id": book.id,
            "isbn": book.isbn,
            "title": book.title,
            "author": book.author,
            "category": book.category,
            "publisher": book.publisher,
            "published_year": book.published_year,
            "pages": book.pages,
            "language": book.language,
            "cover_url": book.cover_url,
            "description": book.description,
            "copies_total": book.copies_total,
            "copies_available": book.copies_available
        }
        for book in books
    ]
    return jsonify(results), 200
