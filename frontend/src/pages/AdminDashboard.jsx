// src/pages/AdminDashboard.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  LayoutDashboard,
  Book,
  Users,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  CreditCard,
} from "lucide-react";
import Navbar from "../components/Navbar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const navigate = useNavigate();
  const { logout } = useAuth();

  // 📊 Sample Data
  const borrowedBooksData = [
    { month: "Jan", borrowed: 40 },
    { month: "Feb", borrowed: 55 },
    { month: "Mar", borrowed: 32 },
    { month: "Apr", borrowed: 70 },
    { month: "May", borrowed: 60 },
    { month: "Jun", borrowed: 90 },
  ];

  const membersData = [
    { name: "Members", value: 300 },
    { name: "Guests", value: 120 },
  ];

  const transactionsData = [
    { id: 1, user: "Alice", book: "React Basics", amount: "$5", method: "Card", date: "2025-08-01" },
    { id: 2, user: "Bob", book: "Flask API", amount: "$7", method: "Cash", date: "2025-08-05" },
    { id: 3, user: "Charlie", book: "SQL Mastery", amount: "$10", method: "Mpesa", date: "2025-08-10" },
  ];

  const COLORS = ["#3b82f6", "#f97316"]; // blue, orange

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <div className="p-6">📊 Dashboard Overview (placeholder)</div>;
      case "books":
        return <div className="p-6">📚 Books Management (placeholder)</div>;
      case "members":
        return <div className="p-6">👥 Members Management (placeholder)</div>;
      case "borrowed":
        return <div className="p-6">📖 Borrowed Books (placeholder)</div>;
      case "reports":
        return (
          <div className="p-6 space-y-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              📈 Reports & Analytics
            </h2>

            {/* Bar Chart */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">
                Monthly Borrowed Books
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={borrowedBooksData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="borrowed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Borrowing Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={membersData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    {membersData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      case "transactions":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              💳 Transactions
            </h2>
            <div className="bg-white rounded-xl shadow-md p-6 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="p-3">User</th>
                    <th className="p-3">Book</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactionsData.map((tx) => (
                    <tr key={tx.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">{tx.user}</td>
                      <td className="p-3">{tx.book}</td>
                      <td className="p-3">{tx.amount}</td>
                      <td className="p-3">{tx.method}</td>
                      <td className="p-3">{tx.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "settings":
        return <div className="p-6">⚙️ Settings (placeholder)</div>;
      default:
        return <div className="p-6">Select an option from sidebar</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-4 text-xl font-bold border-b">📚 Admin Panel</div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveSection("dashboard")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "dashboard" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <LayoutDashboard className="mr-2 h-5 w-5" /> Dashboard
          </button>
          <button
            onClick={() => setActiveSection("books")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "books" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <Book className="mr-2 h-5 w-5" /> Books
          </button>
          <button
            onClick={() => setActiveSection("members")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "members" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <Users className="mr-2 h-5 w-5" /> Members
          </button>
          <button
            onClick={() => setActiveSection("borrowed")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "borrowed" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <ClipboardList className="mr-2 h-5 w-5" /> Borrowed
          </button>
          <button
            onClick={() => setActiveSection("reports")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "reports" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <BarChart3 className="mr-2 h-5 w-5" /> Reports
          </button>
          <button
            onClick={() => setActiveSection("transactions")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "transactions" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <CreditCard className="mr-2 h-5 w-5" /> Transactions
          </button>
          <button
            onClick={() => setActiveSection("settings")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "settings" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <Settings className="mr-2 h-5 w-5" /> Settings
          </button>
        </nav>
        <div className="p-4 border-t">
          <button onClick={() => { logout(); navigate("/admin/login", { replace: true }); }} className="flex items-center w-full p-2 rounded-lg hover:bg-red-100 text-red-600">
            <LogOut className="mr-2 h-5 w-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        {/* Navbar */}
        <div className="sticky top-0 z-10">
          <Navbar />
        </div>

        {/* Page Content */}
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}
