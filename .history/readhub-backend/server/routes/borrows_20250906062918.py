# server/routes/borrows.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from ..extensions import db
from ..models.book import Book
from ..models.borrow import Borrow

borrows_bp = Blueprint("borrows", __name__, url_prefix="/api/borrows")


def _current_user_id():
    return get_jwt_identity()


def _serialize_borrow(b):
    return {
        "id": b.id,
        "book_id": b.book_id,
        "title": b.book.title if b.book else None,
        "author": b.book.author if b.book else None,
        "borrowed_at": b.borrowed_at.isoformat() if b.borrowed_at else None,
        "due_date": b.due_date.isoformat() if b.due_date else None,
        "returned_at": b.returned_at.isoformat() if b.returned_at else None,
    }


def _create_borrow_for(user_id, book, due_date=None):
    if not book:
        return (jsonify({"message": "Book not found"}), 404)

    if book.available_copies <= 0:
        return (jsonify({"message": "No copies available"}), 400)

    # Create borrow
    borrow = Borrow(
        user_id=user_id,
        book_id=book.id,
        borrowed_at=datetime.utcnow(),
        due_date=due_date or datetime.utcnow() + timedelta(days=14),
    )

    try:
        db.session.add(borrow)
        book.available_copies -= 1
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return (jsonify({"message": f"Borrow failed: {str(e)}"}), 500)

    return (borrow, None)


@borrows_bp.post("")
@jwt_required()
def borrow_book():
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    book_id = data.get("book_id")
    due_date_raw = data.get("due_date")

    if not book_id:
        return jsonify({"message": "book_id is required"}), 400

    book = Book.query.get(book_id)
    due_date = None
    if due_date_raw:
        try:
            due_date = datetime.fromisoformat(
                due_date_raw.replace("Z", "+00:00"))
        except Exception:
            pass

    borrow, err = _create_borrow_for(user_id, book, due_date=due_date)
    if err:
        resp, code = err
        return resp, code

    return jsonify({"borrow": _serialize_borrow(borrow)}), 201


@borrows_bp.post("/<int:book_id>")
@jwt_required()
def borrow_book_by_id(book_id: int):
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    due_date_raw = data.get("due_date")
    due_date = None
    if due_date_raw:
        try:
            due_date = datetime.fromisoformat(
                due_date_raw.replace("Z", "+00:00"))
        except Exception:
            pass

    book = Book.query.get(book_id)
    borrow, err = _create_borrow_for(user_id, book, due_date=due_date)
    if err:
        resp, code = err
        return resp, code

    return jsonify({"borrow": _serialize_borrow(borrow)}), 201


@borrows_bp.get("/me")
@jwt_required()
def my_borrows():
    user_id = _current_user_id()
    if not user_id and user_id != 0:
        return jsonify({"message": "Unauthorized"}), 401

    borrows = (
        Borrow.query.filter_by(user_id=user_id)
        .order_by(Borrow.borrowed_at.desc())
        .all()
    )
    return jsonify({"borrows": [_serialize_borrow(b) for b in borrows]}), 200
