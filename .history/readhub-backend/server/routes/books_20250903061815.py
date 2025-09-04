# server/routes/books.py

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import select, or_

from server.extensions import db
from server.models.book import Book
from server.models.user import User

# Blueprint for books
books_bp = Blueprint("books", __name__, url_prefix="/api/books")


def _current_user_and_is_admin():
    """Helper to get current user and check if admin."""
    ident = get_jwt_identity() or {}
    uid = ident.get("id")
    if not uid:
        return None, False
    u = db.session.get(User, uid)
    return u, bool(u and u.role == "admin")


# ------------------------
# List all books
# ------------------------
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


# ------------------------
# Get single book by ID
# ------------------------
@books_bp.get("/<int:book_id>")
def get_book(book_id: int):
    b = db.session.get(Book, book_id)
    if not b:
        return jsonify({"message": "Book not found"}), 404
    return jsonify({"book": b.to_dict()}), 200


# ------------------------
# Create new book (admin only)
# ------------------------
@books_bp.post("")
@jwt_required()
def create_book():
    user, is_admin = _current_user_and_is_admin()
    if not user:
        return jsonify({"message": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"message": "Admin access required"}), 403

    data = request.get_json() or {}
    title = (data.get("title") or "").strip()
    author = (data.get("author") or "").strip()
    isbn = (data.get("isbn") or "").strip()

    if not title or not author or not isbn:
        return jsonify({"message": "title, author, isbn are required"}), 400

    # unique ISBN
    if db.session.execute(select(Book).where(Book.isbn == isbn)).scalar_one_or_none():
        return jsonify({"message": "ISBN already exists"}), 409

    def _int(v):
        s = str(v or "").strip()
        return int(s) if s.isdigit() else None

    copies_total = _int(data.get("copies_total")) or 1
    copies_available = _int(data.get("copies_available"))
    if copies_available is None:
        copies_available = copies_total
    copies_available = max(0, min(copies_available, copies_total))

    b = Book(
        isbn=isbn,
        title=title,
        author=author,
        category=(data.get("category") or "").strip() or None,
        publisher=(data.get("publisher") or "").strip() or None,
        published_year=_int(data.get("published_year")),
        pages=_int(data.get("pages")),
        language=(data.get("language") or "").strip() or None,
        cover_url=(data.get("cover_url") or "").strip() or None,
        description=(data.get("description") or "").strip() or None,
        copies_total=copies_total,
        copies_available=copies_available,
    )
    db.session.add(b)
    db.session.commit()
    return jsonify({"book": b.to_dict()}), 201


# ------------------------
# Update book (admin only)
# ------------------------
@books_bp.patch("/<int:book_id>")
@books_bp.put("/<int:book_id>")
@jwt_required()
def update_book(book_id: int):
    user, is_admin = _current_user_and_is_admin()
    if not user:
        return jsonify({"message": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"message": "Admin access required"}), 403

    b = db.session.get(Book, book_id)
    if not b:
        return jsonify({"message": "Book not found"}), 404

    data = request.get_json() or {}

    # strings
    for f in ["title", "author", "isbn", "category", "publisher", "language", "cover_url", "description"]:
        if f in data:
            val = (data.get(f) or "").strip()
            setattr(b, f, val or None)

    def _maybe_int(key, default=None):
        if key not in data:
            return default
        s = str(data.get(key) or "").strip()
        return int(s) if s.isdigit() else None

    py = _maybe_int("published_year")
    if py is not None:
        b.published_year = py

    pages = _maybe_int("pages")
    if pages is not None:
        b.pages = pages

    ct = _maybe_int("copies_total")
    if ct is not None and ct >= 0:
        b.copies_total = ct
        if b.copies_available > b.copies_total:
            b.copies_available = b.copies_total

    ca = _maybe_int("copies_available")
    if ca is not None and ca >= 0:
        b.copies_available = min(ca, b.copies_total)

    db.session.commit()
    return jsonify({"book": b.to_dict()}), 200


# ------------------------
# Delete book (admin only)
# ------------------------
@books_bp.delete("/<int:book_id>")
@jwt_required()
def delete_book(book_id: int):
    user, is_admin = _current_user_and_is_admin()
    if not user:
        return jsonify({"message": "Unauthorized"}), 401
    if not is_admin:
        return jsonify({"message": "Admin access required"}), 403

    b = db.session.get(Book, book_id)
    if not b:
        return jsonify({"message": "Book not found"}), 404

    db.session.delete(b)
    db.session.commit()
    return jsonify({"message": "Book deleted"}), 200
