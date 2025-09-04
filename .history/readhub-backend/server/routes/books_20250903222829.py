from flask import Blueprint, request, jsonify
from server.extensions import db
from server.models.book import Book
from server.schemas import BookCreateSchema

books_bp = Blueprint("books", __name__)
create_schema = BookCreateSchema()


@books_bp.route("", methods=["POST"])
def create_book():
    payload = request.get_json()
    print("Incoming payload:", payload)  # Debugging
    data = create_schema.load(payload)

    book = Book(**data)
    db.session.add(book)
    db.session.commit()

    return jsonify({"message": "Book created successfully", "book": data}), 201
