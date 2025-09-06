
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from ..extensions import db
from ..models.book import Book
from ..models.borrow import Borrow
from ..models.user import User

borrows_bp = Blueprint("borrows", __name__, url_prefix="/api/borrows")


# Borrow a book
@borrows_bp.post("")
@jwt_required()
def borrow_book():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}
    book_id = data.get("book_id")

    if not book_id:
        return jsonify({"error": "book_id is required"}), 400

    book = Book.query.get(book_id)
    if not book:
        return jsonify({"error": "Book not found"}), 404

    if book.copies_available < 1:
        return jsonify({"error": "No copies available"}), 400

    # Create borrow record
    borrow = Borrow(
        user_id=user_id,
        book_id=book_id,
        borrowed_at=datetime.utcnow(),
        due_date=datetime.utcnow() + timedelta(days=14)
    )
    book.copies_available -= 1

    db.session.add(borrow)
    db.session.commit()

    return jsonify({"borrow": borrow.to_dict()}), 201


# Return a book
@borrows_bp.patch("/<int:borrow_id>/return")
@jwt_required()
def return_book(borrow_id):
    user_id = get_jwt_identity()
    borrow = Borrow.query.get_or_404(borrow_id)

    if borrow.user_id != user_id:
        return jsonify({"error": "Unauthorized"}), 403

    if borrow.returned_at:
        return jsonify({"error": "Book already returned"}), 400

    borrow.returned_at = datetime.utcnow()

    # Increase available copies
    borrow.book.copies_available += 1

    db.session.commit()
    return jsonify({"borrow": borrow.to_dict()}), 200


# Get current user's borrowed books
@borrows_bp.get("/me")
@jwt_required()
def my_borrows():
    user_id = get_jwt_identity()
    borrows = Borrow.query.filter_by(user_id=user_id).order_by(
        Borrow.borrowed_at.desc()).all()
    return jsonify({"borrows": [b.to_dict() for b in borrows]}), 200
