from marshmallow import Schema, fields, validate, pre_load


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
    copies_available = fields.Integer(load_default=None)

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
