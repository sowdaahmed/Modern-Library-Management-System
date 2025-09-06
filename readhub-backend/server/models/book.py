from ..extensions import db
from datetime import datetime


class Book(db.Model):
    __tablename__ = "books"

    id = db.Column(db.Integer, primary_key=True)
    isbn = db.Column(db.String(64), unique=True, nullable=False)
    title = db.Column(db.String(256), nullable=False)
    author = db.Column(db.String(128), nullable=False)
    category = db.Column(db.String(64))
    publisher = db.Column(db.String(128))
    published_year = db.Column(db.Integer)
    pages = db.Column(db.Integer)
    language = db.Column(db.String(64))
    cover_url = db.Column(db.String(512))
    description = db.Column(db.Text)
    copies_total = db.Column(db.Integer, nullable=False, default=1)
    copies_available = db.Column(db.Integer, nullable=False, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # One-to-many: Book -> Borrow
    # Use back_populates to avoid auto-creating a conflicting backref
    borrows = db.relationship(
        "Borrow",
        back_populates="book",
        lazy="dynamic",
    )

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
