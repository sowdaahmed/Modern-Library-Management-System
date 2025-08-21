// src/App.jsx
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AddMember from "./pages/ AddMember";
import MemberList from "./pages/MemberList";
// import MemberCard from "./pages/MemberCard";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  // 🔑 Temporary admin user for testing
  const [user, setUser] = useState({ name: "Admin", role: "admin" });

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        {/* ✅ Pass user into Navbar */}
        <Navbar user={user} />

        <main className="flex-grow pt-16">
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/signup" element={<Signup />} />

            {/* Members */}
            <Route path="/members/add" element={<AddMember />} />
            <Route path="/members" element={<MemberList />} />

            {/* Admin */}
            <Route path="/dashboard" element={<AdminDashboard />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}
