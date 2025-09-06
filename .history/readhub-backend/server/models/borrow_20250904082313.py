# server/models/borrow.py
from datetime import datetime
from ..extensions import db


class Borrow(db.Model):
    __tablename__ = "borrows"

    id = db.Column(db.Integer, primary_key=True)
    # foreign key if you have users table
    user_id = db.Column(db.Integer, nullable=False)
    book_id = db.Column(db.Integer, db.ForeignKey("books.id"), nullable=False)
    borrowed_at = db.Column(
        db.DateTime, default=datetime.utcnow, nullable=False)
    returned_at = db.Column(db.DateTime, nullable=True)

    # Relationship to Book
    book = db.relationship("Book", backref=db.backref("borrows", lazy=True))

    def to_dict(self):
        """Convert borrow record to dictionary for JSON responses"""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "book_id": self.book_id,
            "borrowed_at": self.borrowed_at.isoformat() if self.borrowed_at else None,
            "returned_at": self.returned_at.isoformat() if self.returned_at else None,
            "book": self.book.to_dict() if self.book else None,
        }
