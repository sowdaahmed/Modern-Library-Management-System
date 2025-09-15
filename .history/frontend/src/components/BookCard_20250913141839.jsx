// src/components/BookCard.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function BookCard({ id, title, author, cover, description }) {
  return (
    <div className="bg-white shadow-md rounded-2xl overflow-hidden hover:shadow-xl transition duration-300">
      {/* Book Cover */}
      <img
        src={cover || "/default-book.jpg"} 
        alt={title}
        className="w-full h-48 object-cover"
      />

      {/* Book Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 truncate">{title}</h3>
        <p className="text-sm text-gray-600 mb-2">by {author}</p>
        <p className="text-gray-500 text-sm line-clamp-2 mb-3">
          {description || "No description available"}
        </p>

        {/* Actions */}
        <div className="flex justify-between items-center">
          <Link
            to={`/dashboard/books/${id}`}
            className="text-sm px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            View Details
          </Link>
          <button className="text-sm px-3 py-1 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition">
            Borrow
          </button>
        </div>
      </div>
    </div>f 
  );
}
