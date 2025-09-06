# routes/borrow.py
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from ..extensions import db
from ..models.book import Book
from ..models.borrow import Borrow
from ..models.user import User  # noqa: F401  (kept if referenced elsewhere)

# Existing borrows blueprint (kept)
borrows_bp = Blueprint("borrows", __name__, url_prefix="/api/borrows")
# New: books blueprint to support /api/books/:id/borrow as your frontend expects
books_bp = Blueprint("books_borrow", __name__, url_prefix="/api/books")

# ------------------------
# Helpers
# ------------------------


def _current_user_id() -> int | None:
    """
    Coerce JWT identity to an integer user id.
    Handles: 2, "2", {"id": 2, ...}
    """
    ident = get_jwt_identity()
    try:
        return int(ident["id"]) if isinstance(ident, dict) else int(ident)
    except Exception:
        return None

# ------------------------
# Serialization
# ------------------------


def serialize_book(book: Book) -> dict | None:
    if not book:
        return None
    return {
        "id": book.id,
        "title": book.title,
        "author": getattr(book, "author", None),
        "category": getattr(book, "category", None),
        "publisher": getattr(book, "publisher", None),
        "isbn": getattr(book, "isbn", None),
        "published_year": getattr(book, "published_year", None),
        "pages": getattr(book, "pages", None),
        "language": getattr(book, "language", None),
        "description": getattr(book, "description", None),
        "cover_url": getattr(book, "cover_url", None),
        "copies_total": getattr(book, "copies_total", None),
        "copies_available": getattr(book, "copies_available", None),
    }


def serialize_borrow(borrow: Borrow) -> dict:
    return {
        "id": borrow.id,
        "user_id": borrow.user_id,
        "book_id": borrow.book_id,
        "borrowed_at": borrow.borrowed_at.isoformat() if borrow.borrowed_at else None,
        "due_date": borrow.due_date.isoformat() if borrow.due_date else None,
        "returned_at": borrow.returned_at.isoformat() if borrow.returned_at else None,
        "book": serialize_book(borrow.book),
    }

# ------------------------
# Core borrow creation
# ------------------------


def _create_borrow_for(user_id: int, book: Book, due_date: datetime | None = None):
    if not user_id:
        return None, (jsonify({"error": "Unauthorized"}), 401)

    if not book:
        return None, (jsonify({"error": "Book not found"}), 404)

    if (book.copies_available or 0) < 1:
        return None, (jsonify({"error": "No copies available"}), 400)

    borrow = Borrow(
        user_id=user_id,
        book_id=book.id,
        borrowed_at=datetime.utcnow(),
        due_date=due_date or (datetime.utcnow() + timedelta(days=14)),
    )
    # decrement available copies
    book.copies_available = (book.copies_available or 0) - 1

    db.session.add(borrow)
    db.session.commit()
    return borrow, None

# ========================================================
# Existing route: POST /api/borrows   (body: {book_id})
# ========================================================


@borrows_bp.post("")
@jwt_required()
def borrow_book():
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    book_id = data.get("book_id")
    due_date_raw = data.get("due_date")  # optional ISO from client

    if not book_id:
        return jsonify({"error": "book_id is required"}), 400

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
        return err
    return jsonify({"borrow": serialize_borrow(borrow)}), 201

# =====================================================================
# New route (to match your frontend): POST /api/books/<book_id>/borrow
# =====================================================================


@books_bp.post("/<int:book_id>/borrow")
@jwt_required()
def borrow_book_by_id(book_id: int):
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    # allow client to pass an explicit due_date; otherwise default is 14 days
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
        return err
    return jsonify({"borrow": serialize_borrow(borrow)}), 201

# =====================================
# Return a book: PATCH /api/borrows/:id
# =====================================


@borrows_bp.patch("/<int:borrow_id>/return")
@jwt_required()
def return_book(borrow_id):
    user_id = _current_user_id()
    borrow = Borrow.query.get_or_404(borrow_id)

    if borrow.user_id != user_id:
        return jsonify({"error": "Unauthorized"}), 403

    if borrow.returned_at:
        return jsonify({"error": "Book already returned"}), 400

    borrow.returned_at = datetime.utcnow()

    # Increase available copies
    if borrow.book:
        borrow.book.copies_available = (borrow.book.copies_available or 0) + 1

    db.session.commit()
    return jsonify({"borrow": serialize_borrow(borrow)}), 200

# =====================================
# My borrows: GET /api/borrows/me
# =====================================


@borrows_bp.get("/me")
@jwt_required()
def my_borrows():
    user_id = _current_user_id()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401
    borrows = (
        Borrow.query.filter_by(user_id=user_id)
        .order_by(Borrow.borrowed_at.desc())
        .all()
    )
    return jsonify({"borrows": [serialize_borrow(b) for b in borrows]}), 200
