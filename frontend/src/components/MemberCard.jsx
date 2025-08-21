// src/components/MemberCard.jsx
import React from "react";

export default function MemberCard({ id, name, email, role, onEdit, onDelete }) {
  return (
    <div className="bg-white shadow-md rounded-2xl p-4 hover:shadow-lg transition duration-300">
      {/* Member Info */}
      <h3 className="text-lg font-semibold text-gray-800">{name}</h3>
      <p className="text-sm text-gray-600">{email}</p>
      <span className="inline-block mt-2 px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-600">
        {role || "member"}
      </span>

      {/* Actions */}
      <div className="mt-4 flex gap-3">
        <button
          onClick={() => onEdit(id)}
          className="text-sm px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(id)}
          className="text-sm px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
