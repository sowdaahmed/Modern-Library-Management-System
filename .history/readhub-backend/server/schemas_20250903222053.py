
from marshmallow import Schema, fields


class BookSchema(Schema):
    title = fields.Str(required=True)
    author = fields.Str(required=True)
    isbn = fields.Str(required=True)
    category = fields.Str()
    publisher = fields.Str()
    published_year = fields.Int()
    pages = fields.Int()
    language = fields.Str()
    cover_url = fields.Str()
    description = fields.Str()
    copies_total = fields.Int(required=True)
    copies_available = fields.Int()
