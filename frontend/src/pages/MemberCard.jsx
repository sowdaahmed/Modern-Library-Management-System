import React from "react";

export default function MemberCard({ member }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition">
      <h3 className="text-lg font-semibold">{member.name}</h3>
      <p className="text-gray-600">{member.email}</p>
      <p className="text-gray-600">{member.phone}</p>
      <div className="mt-4 flex space-x-2">
        <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
          Edit
        </button>
        <button className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700">
          Delete
        </button>
      </div>
    </div>
  );
}
