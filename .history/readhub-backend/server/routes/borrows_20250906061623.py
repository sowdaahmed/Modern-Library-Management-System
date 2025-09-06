# server/routes/borrows.py  (only the return lines changed; keep your logic)

@borrows_bp.post("")
@jwt_required()
def borrow_book():
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    book_id = data.get("book_id")
    due_date_raw = data.get("due_date")

    if not book_id:
        return jsonify({"message": "book_id is required"}), 400

    book = Book.query.get(book_id)
    due_date = None
    if due_date_raw:
        try:
            due_date = datetime.fromisoformat(due_date_raw.replace("Z", "+00:00"))
        except Exception:
            pass

    borrow, err = _create_borrow_for(user_id, book, due_date=due_date)
    if err:
        # err is a tuple (jsonify(...), status); normalize message field
        resp, code = err
        data = resp.get_json(silent=True) or {}
        return jsonify({"message": data.get("message") or data.get("error") or "Borrow failed"}), code

    return jsonify({"borrow": _serialize_borrow(borrow)}), 201


@books_bp.post("/<int:book_id>/borrow")
@jwt_required()
def borrow_book_by_id(book_id: int):
    user_id = _current_user_id()
    data = request.get_json(silent=True) or {}
    due_date_raw = data.get("due_date")
    due_date = None
    if due_date_raw:
        try:
            due_date = datetime.fromisoformat(due_date_raw.replace("Z", "+00:00"))
        except Exception:
            pass

    book = Book.query.get(book_id)
    borrow, err = _create_borrow_for(user_id, book, due_date=due_date)
    if err:
        resp, code = err
        data = resp.get_json(silent=True) or {}
        return jsonify({"message": data.get("message") or data.get("error") or "Borrow failed"}), code

    return jsonify({"borrow": _serialize_borrow(borrow)}), 201


@borrows_bp.get("/me")
@jwt_required()
def my_borrows():
    user_id = _current_user_id()
    if not user_id and user_id != 0:
        return jsonify({"message": "Unauthorized"}), 401

    borrows = (
        Borrow.query.filter_by(user_id=user_id)
        .order_by(Borrow.borrowed_at.desc())
        .all()
    )
    return jsonify({"borrows": [_serialize_borrow(b) for b in borrows]}), 200
