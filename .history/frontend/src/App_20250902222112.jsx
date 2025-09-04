// src/App.jsx
import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext.jsx";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import AddMember from "./pages/AddMember";
import MemberList from "./pages/MemberList";
// import MemberCard from "./pages/MemberCard";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard.jsx";
import Profile from "./pages/Profile.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import Books from "./components/forms/Books.jsx";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const isAuthRoute = ["/login", "/signup", "/forgot", "/admin/login"].includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hide Navbar on auth routes when not logged in */}
      {!(!user && isAuthRoute) && <Navbar user={user} />}

      <main className="flex-grow pt-16">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/members" element={<MemberList />} />
           <Route path='/books' element={<Books/>} />

          {/* Members */}
          <Route
            path="/members/add"
            element={
              <ProtectedRoute user={user}>
                <AddMember />
              </ProtectedRoute>
            }
          />

          {/* Account */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute user={user}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute user={user}>
                <ChangePassword />
              </ProtectedRoute>
            }
          />

          {/* User Dashboard */}
          <Route
            path="/user-dashboard"
            element={
              <ProtectedRoute user={user}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user} role="admin" redirectTo="/admin/login">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
         
        </Routes>
      </main>
      

      {/* Hide Footer on auth routes when not logged in */}
      {!(!user && isAuthRoute) && <Footer />}
    </div>
  );
}
