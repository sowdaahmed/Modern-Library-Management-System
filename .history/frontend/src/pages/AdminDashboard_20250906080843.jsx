import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
import { useAuth } from "../context/AuthContext.jsx";
import { AuthApi } from "../lib/api.js";
import Books from "../components/forms/Books";
import {
  BarChart as ReBarChart,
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
  const [users, setUsers] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { logout, token, user: currentUser } = useAuth();

  // 📊 Sample data (unchanged visuals)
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

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await AuthApi.getUsers(token);
      setUsers(Array.isArray(res?.users) ? res.users : []);
    } catch (e) {
      setError(e.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch borrowed books for the admin view
  const fetchBorrowedBooks = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      // You may want to use a dedicated API for all borrows, or use /api/borrows for admin
      const res = await AuthApi.getAllBorrows(token);
      setBorrowedBooks(Array.isArray(res?.borrows) ? res.borrows : []);
    } catch (e) {
      setError(e.message || "Failed to fetch borrowed books");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (activeSection === "members" || activeSection === "dashboard") fetchUsers();
    if (activeSection === "borrowed") fetchBorrowedBooks();
  }, [activeSection, fetchUsers, fetchBorrowedBooks]);

  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) return;
    try {
      await AuthApi.deleteUser(token, userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setError("");
    } catch (e) {
      setError(e.message || "Failed to delete user");
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard": {
        const totalUsers = users.length;
        const totalAdmins = users.filter((u) => u.role === "admin").length;
        const totalMembers = totalUsers - totalAdmins;
        const totalBorrowed = borrowedBooksData.reduce((a, b) => a + (b.borrowed || 0), 0);

        return (
          <div className="p-6 space-y-8">
            <h2 className="text-2xl font-bold text-gray-800">📊 Dashboard Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-sm text-gray-500 mb-1">Total Users</div>
                <div className="text-3xl font-bold text-blue-600">{totalUsers}</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-sm text-gray-500 mb-1">Admins</div>
                <div className="text-3xl font-bold text-purple-600">{totalAdmins}</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-sm text-gray-500 mb-1">Members</div>
                <div className="text-3xl font-bold text-green-600">{totalMembers}</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-sm text-gray-500 mb-1">Borrowed (Total)</div>
                <div className="text-3xl font-bold text-orange-600">{totalBorrowed}</div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Monthly Borrowed Books</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={borrowedBooksData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="borrowed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      }

      case "books":
        return <Books />;

      case "members":
        return (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">👥 Members Management</h2>
              <div className="text-sm text-gray-600">Total Users: {users.length}</div>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                {error}
              </div>
            )}
            {loading ? (
              <div className="text-center py-8">
                <div className="text-gray-600">Loading users...</div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-4 font-semibold text-gray-700">Name</th>
                        <th className="p-4 font-semibold text-gray-700">Email</th>
                        <th className="p-4 font-semibold text-gray-700">Role</th>
                        <th className="p-4 font-semibold text-gray-700">Joined</th>
                        <th className="p-4 font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => {
                        const isCurrentUser = currentUser?.id === user.id;
                        const canDelete = !isCurrentUser && user.role !== "admin";
                        return (
                          <tr key={user.id} className="border-b hover:bg-gray-50">
                            <td className="p-4">
                              <div className="font-medium text-gray-900">{user.name}</div>
                            </td>
                            <td className="p-4 text-gray-600">{user.email}</td>
                            <td className="p-4">
                              <span
                                className={`px-2 py-1 text-xs rounded-full ${
                                  user.role === "admin"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="p-4 text-gray-600">
                              {user.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}
                            </td>
                            <td className="p-4">
                              {canDelete ? (
                                <button
                                  onClick={() => handleDelete(user.id, user.name)}
                                  className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                                >
                                  Delete
                                </button>
                              ) : (
                                <span className="text-gray-400 text-sm">
                                  {isCurrentUser ? "Current user" : "Protected"}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {users.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-gray-500">
                            No users found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );

      case "borrowed":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">📖 Borrowed Books</h2>
            {loading ? (
              <div className="text-center py-8 text-gray-600">Loading borrowed books...</div>
            ) : error ? (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>
            ) : (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-4 font-semibold text-gray-700">User</th>
                        <th className="p-4 font-semibold text-gray-700">Book</th>
                        <th className="p-4 font-semibold text-gray-700">Borrowed At</th>
                        <th className="p-4 font-semibold text-gray-700">Due Date</th>
                        <th className="p-4 font-semibold text-gray-700">Returned At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {borrowedBooks.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-gray-500">
                            No borrowed books found.
                          </td>
                        </tr>
                      ) : (
                        borrowedBooks.map((borrow) => (
                          <tr key={borrow.id} className="border-b hover:bg-gray-50">
                            <td className="p-4">{borrow.user?.name || borrow.user_id}</td>
                            <td className="p-4">{borrow.book?.title || borrow.book_id}</td>
                            <td className="p-4">{borrow.borrowed_at ? new Date(borrow.borrowed_at).toLocaleDateString() : "N/A"}</td>
                            <td className="p-4">{borrow.due_date ? new Date(borrow.due_date).toLocaleDateString() : "N/A"}</td>
                            <td className="p-4">{borrow.returned_at ? new Date(borrow.returned_at).toLocaleDateString() : <span className="text-orange-600">Not Returned</span>}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );

      case "reports":
        return (
          <div className="p-6 space-y-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">📈 Reports & Analytics</h2>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Monthly Borrowed Books</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={borrowedBooksData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="borrowed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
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
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Professional Chat Analysis</h3>
              <div className="text-gray-700">
                <ul className="list-disc ml-6 space-y-2">
                  <li>
                    <strong>Borrowing Trends:</strong> The bar chart above shows monthly borrowing activity, helping you identify peak usage periods and plan inventory.
                  </li>
                  <li>
                    <strong>User Segmentation:</strong> The pie chart breaks down members vs guests, providing insight into your user base and engagement.
                  </li>
                  <li>
                    <strong>Recommendations:</strong> Consider increasing book stock during high-demand months and engaging guests to convert them to members.
                  </li>
                  <li>
                    <strong>Data-Driven Decisions:</strong> Use these analytics to optimize library operations, improve user satisfaction, and boost overall performance.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case "transactions":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">💳 Transactions</h2>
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
          <button
            onClick={() => {
              logout();
              navigate("/admin/login", { replace: true });
            }}
            className="flex items-center w-full p-2 rounded-lg hover:bg-red-100 text-red-600"
          >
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