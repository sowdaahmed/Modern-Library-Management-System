# server/routes/books.py
from flask import Blueprint, request, jsonify
from marshmallow import Schema, fields, validate, ValidationError, pre_load
from sqlalchemy.exc import IntegrityError
from sqlalchemy import or_
from flask_jwt_extended import jwt_required, get_jwt
from ..extensions import db
from ..models.book import Book

books_bp = Blueprint("books", __name__, url_prefix="/api/books")


# ---------- Helpers ----------
def _book_to_dict(b: Book) -> dict:
    """Use model.to_dict() if present, otherwise build a safe dict."""
    if hasattr(b, "to_dict") and callable(getattr(b, "to_dict")):
        return b.to_dict()
    return {
        "id": b.id,
        "title": getattr(b, "title", None),
        "author": getattr(b, "author", None),
        "category": getattr(b, "category", None),
        "publisher": getattr(b, "publisher", None),
        "isbn": getattr(b, "isbn", None),
        "published_year": getattr(b, "published_year", None),
        "pages": getattr(b, "pages", None),
        "language": getattr(b, "language", None),
        "description": getattr(b, "description", None),
        "cover_url": getattr(b, "cover_url", None),
        "copies_total": getattr(b, "copies_total", None),
        "copies_available": getattr(b, "copies_available", None),
    }


def _require_admin() -> tuple[bool, tuple] | None:
    """Return (False, (json, code)) if caller is not admin; otherwise None."""
    claims = get_jwt() or {}
    if claims.get("role") != "admin":
        return False, (jsonify({"message": "Admin access required"}), 403)
    return None


# ---------- Schemas ----------
class BookCreateSchema(Schema):
    isbn = fields.Str(required=True, validate=validate.Length(min=1, max=64))
    title = fields.Str(required=True, validate=validate.Length(min=1))
    author = fields.Str(required=True, validate=validate.Length(min=1))
    category = fields.Str(load_default=None, allow_none=True)
    publisher = fields.Str(load_default=None, allow_none=True)
    published_year = fields.Integer(load_default=None, allow_none=True)
    pages = fields.Integer(load_default=None, allow_none=True)
    language = fields.Str(load_default=None, allow_none=True)
    cover_url = fields.Str(
        load_default=None,
        allow_none=True,
        validate=validate.URL(require_tld=False, schemes={"http", "https"}),
    )
    description = fields.Str(load_default=None, allow_none=True)
    copies_total = fields.Integer(required=True)
    copies_available = fields.Integer(load_default=None, allow_none=True)

    @pre_load
    def coerce_empty(self, data, **kwargs):
        for key in ["published_year", "pages", "copies_total", "copies_available"]:
            if key in data:
                if data[key] == "":
                    data[key] = None
                else:
                    try:
                        data[key] = int(data[key])
                    except (ValueError, TypeError):
                        pass
        return data


class BookPatchSchema(Schema):
    isbn = fields.Str(validate=validate.Length(min=1, max=64))
    title = fields.Str(validate=validate.Length(min=1))
    author = fields.Str(validate=validate.Length(min=1))
    category = fields.Str(allow_none=True)
    publisher = fields.Str(allow_none=True)
    published_year = fields.Integer(allow_none=True)
    pages = fields.Integer(allow_none=True)
    language = fields.Str(allow_none=True)
    cover_url = fields.Str(
        allow_none=True,
        validate=validate.URL(require_tld=False, schemes={"http", "https"}),
    )
    description = fields.Str(allow_none=True)
    copies_total = fields.Integer()
    copies_available = fields.Integer()

    @pre_load
    def coerce_empty(self, data, **kwargs):
        for key in ["published_year", "pages", "copies_total", "copies_available"]:
            if key in data:
                if data[key] == "":
                    data[key] = None
                else:
                    try:
                        data[key] = int(data[key])
                    except (ValueError, TypeError):
                        pass
        return data


create_schema = BookCreateSchema()
patch_schema = BookPatchSchema()


# ---------- Routes ----------
@books_bp.get("")
@jwt_required(optional=True)
def list_books():
    """
    Supports the frontend call:
      GET /api/books?page=1&page_size=12&q=foo
    Returns:
      { books, total, total_pages, page, page_size }
    """
    # pagination
    try:
        page = max(int(request.args.get("page", 1)), 1)
    except Exception:
        page = 1
    try:
        page_size = int(request.args.get("page_size", 12))
        page_size = min(max(page_size, 1), 100)
    except Exception:
        page_size = 12

    q = (request.args.get("q") or "").strip()

    query = Book.query
    if q:
        like = f"%{q}%"
        query = query.filter(
            or_(
                Book.title.ilike(like),
                Book.author.ilike(like),
                Book.isbn.ilike(like),
                Book.category.ilike(like),
                Book.publisher.ilike(like),
                Book.language.ilike(like),
            )
        )

    total = query.count()
    total_pages = max((total + page_size - 1) // page_size, 1)

    rows = (
        query.order_by(Book.title.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return (
        jsonify(
            {
                "books": [_book_to_dict(b) for b in rows],
                "total": total,
                "total_pages": total_pages,
                "page": page,
                "page_size": page_size,
            }
        ),
        200,
    )


@books_bp.get("/<int:book_id>")
@jwt_required(optional=True)
def get_book(book_id: int):
    b = Book.query.get_or_404(book_id)
    return jsonify({"book": _book_to_dict(b)}), 200


@books_bp.post("")
@jwt_required()
def create_book():
    # admin guard
    not_admin = _require_admin()
    if not_admin:
        return not_admin[1]

    payload = request.get_json(silent=True) or {}
    try:
        data = create_schema.load(payload)
    except ValidationError as err:
        return jsonify({"message": "Validation failed", "errors": err.messages}), 400

    # default copies_available
    if data.get("copies_available") is None:
        data["copies_available"] = data["copies_total"]

    if data["copies_available"] > data["copies_total"]:
        return (
            jsonify(
                {
                    "message": "Validation failed",
                    "errors": {"copies_available": ["Cannot exceed copies_total"]},
                }
            ),
            400,
        )

    b = Book(**data)
    db.session.add(b)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "conflict", "details": "ISBN already exists"}), 409

    return jsonify({"book": _book_to_dict(b)}), 201


@books_bp.patch("/<int:book_id>")
@jwt_required()
def update_book(book_id: int):
    # admin guard
    not_admin = _require_admin()
    if not_admin:
        return not_admin[1]

    b = Book.query.get_or_404(book_id)
    try:
        data = patch_schema.load(request.get_json(silent=True) or {})
    except ValidationError as err:
        return jsonify({"message": "Validation failed", "errors": err.messages}), 400

    for k, v in data.items():
        setattr(b, k, v)

    ct = data.get("copies_total", b.copies_total)
    ca = data.get("copies_available", b.copies_available)
    if ca is not None and ct is not None and ca > ct:
        return (
            jsonify(
                {
                    "message": "Validation failed",
                    "errors": {"copies_available": ["Cannot exceed copies_total"]},
                }
            ),
            400,
        )

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "conflict", "details": "ISBN already exists"}), 409

    return jsonify({"book": _book_to_dict(b)}), 200


@books_bp.delete("/<int:book_id>")
@jwt_required()
def delete_book(book_id: int):
    # admin guard
    not_admin = _require_admin()
    if not_admin:
        return not_admin[1]

    b = Book.query.get_or_404(book_id)
    db.session.delete(b)
    db.session.commit()
    return jsonify({"ok": True}), 200
