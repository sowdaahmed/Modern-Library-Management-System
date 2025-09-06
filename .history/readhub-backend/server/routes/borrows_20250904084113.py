# server/routes/borrows.py
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from server.extensions import db
from server.models.book import Book
from server.models.borrow import Borrow
from server.models.user import User

borrows_bp = Blueprint("borrows", __name__, url_prefix="/api/borrows")


# -------- Borrow a Book --------
@borrows_bp.post("/<int:book_id>")
@jwt_required()
def borrow_book(book_id):
    user_id = get_jwt_identity()
    book = Book.query.get_or_404(book_id)

    if book.copies_available < 1:
        return jsonify({"error": "Book not available"}), 400

    # Create borrow record
    borrow = Borrow(
        user_id=user_id,
        book_id=book.id,
        due_date=datetime.utcnow() + timedelta(days=14)  # default: 2 weeks
    )

    book.copies_available -= 1
    db.session.add(borrow)
    db.session.commit()

    return jsonify({"borrow": borrow.to_dict()}), 201


# -------- Return a Book --------
@borrows_bp.post("/<int:borrow_id>/return")
@jwt_required()
def return_book(borrow_id):
    user_id = get_jwt_identity()
    borrow = Borrow.query.get_or_404(borrow_id)

    if borrow.user_id != user_id:
        return jsonify({"error": "Not authorized"}), 403

    if borrow.returned_at is not None:
        return jsonify({"error": "Book already returned"}), 400

    borrow.returned_at = datetime.utcnow()
    borrow.book.copies_available += 1

    db.session.commit()
    return jsonify({"borrow": borrow.to_dict()}), 200


# -------- View My Borrowed Books --------
@borrows_bp.get("/my")
@jwt_required()
def my_borrows():
    user_id = get_jwt_identity()
    borrows = Borrow.query.filter_by(user_id=user_id).order_by(Borrow.borrowed_at.desc()).all()

    return jsonify({
        "borrows": [b.to_dict() for b in borrows]
    }), 200
