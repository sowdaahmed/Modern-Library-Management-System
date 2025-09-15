from ..extensions import db
from datetime import datetime


class Borrow(db.Model):
    __tablename__ = "borrows"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    book_id = db.Column(db.Integer, db.ForeignKey("books.id"), nullable=False)
    borrowed_at = db.Column(db.DateTime, default=datetime.utcnow)
    due_date = db.Column(db.DateTime)
    returned_at = db.Column(db.DateTime)

    # Many-to-one: Borrow -> Book (mirror the relationship above)
    book = db.relationship(
        "Book",
        back_populates="borrows",
    )
    # Many-to-one: Borrow -> User
    user = db.relationship("User", back_populates="borrows")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "user_name": self.user.name if self.user else None,  # Include borrower's name
            "book_id": self.book_id,
            "borrowed_at": self.borrowed_at.isoformat() if self.borrowed_at else None,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "returned_at": self.returned_at.isoformat() if self.returned_at else None,
            "book": self.book.to_dict() if self.book else None,
        }
