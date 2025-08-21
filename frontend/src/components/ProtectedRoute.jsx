// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, user }) {
  if (!user) {
    // not logged in
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    // logged in but not admin
    return <Navigate to="/" replace />;
  }

  return children;
}
