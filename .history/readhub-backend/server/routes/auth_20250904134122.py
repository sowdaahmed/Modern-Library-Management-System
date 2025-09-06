# routes/auth.py
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt,
)
from sqlalchemy import select
from datetime import datetime, timedelta
import os
import secrets
import hashlib

from ..extensions import db
from ..models.user import User
from ..utils.mailer import send_reset_email

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/signup")
def signup():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not name or not email or not password:
        return jsonify({"message": "name, email and password are required"}), 400

    existing = db.session.execute(
        select(User).where(User.email == email)
    ).scalar_one_or_none()
    if existing:
        return jsonify({"message": "Email already registered"}), 409

    user = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        role="member",
    )
    db.session.add(user)
    db.session.commit()

    # ⬅️ use INT identity (consistent with borrow routes)
    token = create_access_token(
        identity=int(user.id),
        additional_claims={"email": user.email, "role": user.role},
    )
    return jsonify({"user": user.to_dict(), "token": token}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"message": "email and password are required"}), 400

    # Hardcoded admin credentials
    if email == "ayanmoha4949@gmail.com" and password == "8495452":
        admin_user = {
            "id": 0,
            "name": "Admin",
            "email": email,
            "role": "admin",
            "created_at": datetime.utcnow().isoformat(),
        }
        # ⬅️ INT identity for admin as well
        token = create_access_token(
            identity=0,
            additional_claims={"email": email, "role": "admin"},
        )
        return jsonify({"user": admin_user, "token": token}), 200

    # All other users checked from the database
    user = db.session.execute(
        select(User).where(User.email == email)
    ).scalar_one_or_none()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"message": "Invalid credentials"}), 401

    token = create_access_token(
        identity=int(user.id),  # ⬅️ INT identity
        additional_claims={"email": user.email, "role": user.role},
    )
    return jsonify({"user": user.to_dict(), "token": token}), 200


@auth_bp.post("/forgot")
def forgot_password():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    if not email:
        return jsonify({"message": "email is required"}), 400

    user = db.session.execute(
        select(User).where(User.email == email)
    ).scalar_one_or_none()
    # Always respond 200 to avoid user enumeration
    if not user:
        return jsonify({"message": "If that email exists, a reset code was sent"}), 200

    # Generate 7-digit numeric code
    code = f"{secrets.randbelow(10**7):07d}"
    # Hash code before saving
    code_hash = hashlib.sha256(code.encode()).hexdigest()

    expiry_minutes = int(os.getenv("RESET_CODE_EXPIRY_MINUTES", "10"))
    user.reset_code_hash = code_hash
    user.reset_code_expires_at = datetime.utcnow() + timedelta(minutes=expiry_minutes)
    db.session.commit()

    # Send email (don’t break flow if SMTP fails; log the error)
    try:
        send_reset_email(to_email=user.email, code=code)
    except Exception as exc:
        # You’ll see the real cause in the server logs
        print(f"[auth.forgot] send_reset_email failed: {exc!r}")

    return jsonify({"message": "If that email exists, a reset code was sent"}), 200


@auth_bp.post("/reset")
def reset_password():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    code = (data.get("code") or "").strip()
    new_password = data.get("password") or ""

    if not email or not code or not new_password:
        return jsonify({"message": "email, code and password are required"}), 400

    user = db.session.execute(
        select(User).where(User.email == email)
    ).scalar_one_or_none()
    if not user or not user.reset_code_hash:
        return jsonify({"message": "Invalid or expired code"}), 400

    if not user.reset_code_expires_at or user.reset_code_expires_at < datetime.utcnow():
        # invalidate
        user.reset_code_hash = None
        user.reset_code_expires_at = None
        db.session.commit()
        return jsonify({"message": "Invalid or expired code"}), 400

    submitted_hash = hashlib.sha256(code.encode()).hexdigest()
    if submitted_hash != user.reset_code_hash:
        return jsonify({"message": "Invalid or expired code"}), 400

    user.password_hash = generate_password_hash(new_password)
    user.reset_code_hash = None
    user.reset_code_expires_at = None
    db.session.commit()

    return jsonify({"message": "Password reset successful"}), 200


@auth_bp.get("/me")
@jwt_required()
def me():
    user_id = get_jwt_identity()  # now an INT
    claims = get_jwt()

    if user_id == 0:  # Special case: hardcoded admin
        admin_user = {
            "id": 0,
            "name": "Admin",
            "email": claims.get("email"),
            "role": claims.get("role"),
            "created_at": datetime.utcnow().isoformat(),
        }
        return jsonify({"user": admin_user}), 200

    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"message": "Unauthorized"}), 401
    return jsonify({"user": user.to_dict()}), 200


@auth_bp.post("/change_password")
@jwt_required()
def change_password():
    user_id = get_jwt_identity()  # INT
    if user_id is None:
        return jsonify({"message": "Unauthorized"}), 401

    # Hardcoded admin cannot change password
    if user_id == 0:
        return jsonify({"message": "Admin password cannot be changed"}), 400

    data = request.get_json() or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""
    if not current_password or not new_password:
        return jsonify({"message": "current_password and new_password are required"}), 400
    if len(new_password) < 6:
        return jsonify({"message": "New password must be at least 6 characters"}), 400

    user = db.session.get(User, user_id)
    if not user or not check_password_hash(user.password_hash, current_password):
        return jsonify({"message": "Current password is incorrect"}), 400

    user.password_hash = generate_password_hash(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated"}), 200


@auth_bp.get("/users")
@jwt_required()
def get_users():
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"message": "Admin access required"}), 403

    users = db.session.execute(
        select(User).order_by(User.created_at.desc())
    ).scalars().all()
    return jsonify({"users": [u.to_dict() for u in users]}), 200


@auth_bp.delete("/users/<int:user_id>")
@jwt_required()
def delete_user(user_id):
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({"message": "Admin access required"}), 403

    # Prevent current user (including admin id 0) from deleting themselves
    if get_jwt_identity() == user_id:
        return jsonify({"message": "Cannot delete your own account"}), 400

    user_to_delete = db.session.get(User, user_id)
    if not user_to_delete:
        return jsonify({"message": "User not found"}), 404

    if user_to_delete.role == "admin":
        return jsonify({"message": "Cannot delete admin accounts"}), 400

    db.session.delete(user_to_delete)
    db.session.commit()
    return jsonify({"message": "User deleted successfully"}), 200
