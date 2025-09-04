from ..extensions import db
from datetime import datetime


class BookCreateSchema(Schema):
    isbn = fields.Str(required=True, validate=validate.Length(min=1, max=64))
    title = fields.Str(required=True, validate=validate.Length(min=1))
    author = fields.Str(required=True, validate=validate.Length(min=1))
    category = fields.Str(load_default=None, allow_none=True)
    publisher = fields.Str(load_default=None, allow_none=True)
    published_year = fields.Integer(load_default=None, allow_none=True)
    pages = fields.Integer(load_default=None, allow_none=True)
    language = fields.Str(load_default=None, allow_none=True)
    cover_url = fields.Str(load_default=None, allow_none=True)
    description = fields.Str(load_default=None, allow_none=True)
    copies_total = fields.Integer(required=True)
    copies_available = fields.Integer(load_default=None, allow_none=True)

    def to_dict(self):
        return {
            "id": self.id,
            "isbn": self.isbn,
            "title": self.title,
            "author": self.author,
            "category": self.category,
            "publisher": self.publisher,
            "published_year": self.published_year,
            "pages": self.pages,
            "language": self.language,
            "cover_url": self.cover_url,
            "description": self.description,
            "copies_total": self.copies_total,
            "copies_available": self.copies_available,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
