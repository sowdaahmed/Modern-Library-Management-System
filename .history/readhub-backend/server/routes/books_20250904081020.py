# server/routes/books.py
from flask import Blueprint, request, jsonify
from marshmallow import Schema, fields, validate, ValidationError, pre_load
from sqlalchemy.exc import IntegrityError
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..extensions import db
from server.models.book import Book

books_bp = Blueprint("books", __name__, url_prefix="/api/books")


# -------- Schemas --------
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
        validate=validate.URL(require_tld=False, schemes={"http", "https"})
    )
    description = fields.Str(load_default=None, allow_none=True)
    copies_total = fields.Integer(required=True)
    copies_available = fields.Integer(load_default=None, allow_none=True)

    @pre_load
    def coerce_empty_strings(self, data, **kwargs):
        """Convert empty strings to None and coerce numeric fields to int if possible."""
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
        validate=validate.URL(require_tld=False, schemes={"http", "https"})
    )
    description = fields.Str(allow_none=True)
    copies_total = fields.Integer()
    copies_available = fields.Integer()

    @pre_load
    def coerce_empty_strings(self, data, **kwargs):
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


# -------- Routes --------
@books_bp.get("")
@jwt_required(optional=True)
def list_books():
    q = (request.args.get("q") or "").strip()
    query = Book.query
    if q:
        like = f"%{q}%"
        query = query.filter(
            db.or_(
                Book.title.ilike(like),
                Book.author.ilike(like),
                Book.isbn.ilike(like),
                Book.category.ilike(like),
                Book.publisher.ilike(like),
                Book.language.ilike(like),
            )
        )
    rows = query.order_by(Book.created_at.desc()).all()
    return jsonify({"books": [b.to_dict() for b in rows]}), 200


@books_bp.post("")
@jwt_required()
def create_book():
    payload = request.get_json(silent=True) or {}
    try:
        data = create_schema.load(payload)
    except ValidationError as err:
        return jsonify({
            "message": "Validation failed",
            "errors": err.messages
        }), 400

    # Default copies_available if not provided
    if data.get("copies_available") is None:
        data["copies_available"] = data["copies_total"]

    # Prevent invalid copies_available
    if data["copies_available"] > data["copies_total"]:
        return jsonify({
            "message": "Validation failed",
            "errors": {"copies_available": ["Cannot exceed copies_total"]}
        }), 400

    b = Book(**data)
    db.session.add(b)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "conflict", "details": "ISBN already exists"}), 409

    return jsonify({"book": b.to_dict()}), 201


@books_bp.patch("/<int:book_id>")
@jwt_required()
def update_book(book_id):
    b = Book.query.get_or_404(book_id)
    try:
        data = patch_schema.load(request.get_json(silent=True) or {})
    except ValidationError as err:
        return jsonify({
            "message": "Validation failed",
            "errors": err.messages
        }), 400

    for k, v in data.items():
        setattr(b, k, v)

    ct = data.get("copies_total", b.copies_total)
    ca = data.get("copies_available", b.copies_available)
    if ca is not None and ct is not None and ca > ct:
        return jsonify({
            "message": "Validation failed",
            "errors": {"copies_available": ["Cannot exceed copies_total"]}
        }), 400

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "conflict", "details": "ISBN already exists"}), 409

    return jsonify({"book": b.to_dict()}), 200


@books_bp.delete("/<int:book_id>")
@jwt_required()
def delete_book(book_id):
    b = Book.query.get_or_404(book_id)
    db.session.delete(b)
    db.session.commit()
    return jsonify({"ok": True}), 200


# -------- Borrow & Return Routes --------
@books_bp.post("/<int:book_id>/borrow")
@jwt_required()
def borrow_book(book_id):
    b = Book.query.get_or_404(book_id)

    if b.copies_available <= 0:
        return jsonify({"error": "not_available", "details": "No copies available"}), 400

    b.copies_available -= 1
    db.session.commit()

    return jsonify({
        "message": f"You borrowed '{b.title}'",
        "book": b.to_dict()
    }), 200


@books_bp.post("/<int:book_id>/return")
@jwt_required()
def return_book(book_id):
    b = Book.query.get_or_404(book_id)

    if b.copies_available >= b.copies_total:
        return jsonify({"error": "invalid_action", "details": "All copies are already returned"}), 400

    b.copies_available += 1
    db.session.commit()

    return jsonify({
        "message": f"You returned '{b.title}'",
        "book": b.to_dict()
    }), 200
