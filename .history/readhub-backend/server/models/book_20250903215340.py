from ..extensions import db
from datetime import datetime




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
