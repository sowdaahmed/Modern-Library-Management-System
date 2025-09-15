# server/routes/borrows.py
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from datetime import datetime, timedelta

from ..extensions import db
from ..models.book import Book
from ..models.borrow import Borrow
from ..models.user import User  # used to map hardcoded admin identity

# Blueprints
borrows_bp = Blueprint("borrows", __name__, url_prefix="/api/borrows")
# ✅ Secondary blueprint renamed so it doesn't clash with routes/books.py
books_borrow_bp = Blueprint("books_borrow", __name__, url_prefix="/api/books")

# ------------------------
# Helpers
# ------------------------


def _current_user_id():
    """
    Coerce JWT identity (string) to int user id.
    Special-case identity "0" (hardcoded admin):
    - If a real admin row exists (by email), map to that id.
    - Otherwise, disallow borrowing (return None).
    """
    ident = get_jwt_identity()
    try:
        if isinstance(ident, dict):
            ident = ident.get("id")
        ident = str(ident)

        if ident == "0":
            claims = get_jwt() or {}
            admin_email = claims.get("email") or "ayanmoha4949@gmail.com"
            admin = User.query.filter_by(email=admin_email).first()
            if admin:
                return int(admin.id)
            return None  # block if no DB user for admin

        return int(ident)
    except Exception:
        return None


def _serialize_book(book: Book):
    if not book:
        return None
    return {
        "id": book.id,
        "title": getattr(book, "title", None),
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


def _serialize_borrow(borrow: Borrow):
    return {
        "id": borrow.id,
        "user_id": borrow.user_id,
        "user_name": borrow.user.name if borrow.user else None,  # Include borrower's name
        "book_id": borrow.book_id,
        "borrowed_at": borrow.borrowed_at.isoformat() if borrow.borrowed_at else None,
        "due_date": borrow.due_date.isoformat() if borrow.due_date else None,
        "returned_at": borrow.returned_at.isoformat() if borrow.returned_at else None,
        "book": _serialize_book(borrow.book),
    }


def _create_borrow_for(user_id, book: Book, due_date=None):
    if not user_id:
        return None, (jsonify({"message": "Unauthorized"}), 401)
    if not book:
        return None, (jsonify({"message": "Book not found"}), 404)
    if (book.copies_available or 0) < 1:
        return None, (jsonify({"message": "No copies available"}), 400)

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
# GET /api/borrows   (admin-only list for dashboard)
# Optional query params:
#   - status: 'active' | 'returned'
#   - user_id: int
# ========================================================
@borrows_bp.get("")
@jwt_required()
def list_borrows_admin():
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return jsonify({"message": "Admin access required"}), 403

    q = Borrow.query

    user_id = request.args.get("user_id", type=int)
    if user_id:
        q = q.filter(Borrow.user_id == user_id)

    status = (request.args.get("status") or "").lower()
    if status == "active":
        q = q.filter(Borrow.returned_at.is_(None))
    elif status == "returned":
        q = q.filter(Borrow.returned_at.is_not(None))

    rows = q.order_by(Borrow.borrowed_at.desc()).all()
    return jsonify({"borrows": [_serialize_borrow(b) for b in rows]}), 200


# ========================================================
# POST /api/borrows   (body: {book_id, due_date?})
# ========================================================
@borrows_bp.post("")
@jwt_required()
def borrow_book():
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    book_id = data.get("book_id")
    due_date_raw = data.get("due_date")  # optional ISO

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
        payload = resp.get_json(silent=True) or {}
        return jsonify({"message": payload.get("message") or payload.get("error") or "Borrow failed"}), code

    return jsonify({"borrow": _serialize_borrow(borrow)}), 201


# =====================================================================
# POST /api/books/<book_id>/borrow   (frontend uses this)
# =====================================================================
@books_borrow_bp.post("/<int:book_id>/borrow")
@jwt_required()
def borrow_book_by_id(book_id: int):
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    due_date_raw = data.get("due_date")  # optional ISO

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
        payload = resp.get_json(silent=True) or {}
        return jsonify({"message": payload.get("message") or payload.get("error") or "Borrow failed"}), code

    return jsonify({"borrow": _serialize_borrow(borrow)}), 201


# =====================================
# PATCH /api/borrows/:id/return
# =====================================
@borrows_bp.patch("/<int:borrow_id>/return")
@jwt_required()
def return_book(borrow_id):
    user_id = _current_user_id()
    borrow = Borrow.query.get_or_404(borrow_id)

    if borrow.user_id != user_id:
        return jsonify({"message": "Unauthorized"}), 403

    if borrow.returned_at:
        return jsonify({"message": "Book already returned"}), 400

    borrow.returned_at = datetime.utcnow()

    # Increase available copies
    if borrow.book:
        borrow.book.copies_available = (borrow.book.copies_available or 0) + 1

    db.session.commit()
    return jsonify({"borrow": _serialize_borrow(borrow)}), 200


# =====================================
# GET /api/borrows/me
# =====================================
@borrows_bp.get("/me")
@jwt_required()
def my_borrows():
    user_id = _current_user_id()
    if user_id is None:
        return jsonify({"message": "Unauthorized"}), 401

    borrows = (
        Borrow.query.filter_by(user_id=user_id)
        .order_by(Borrow.borrowed_at.desc())
        .all()
    )
    return jsonify({"borrows": [_serialize_borrow(b) for b in borrows]}), 200
