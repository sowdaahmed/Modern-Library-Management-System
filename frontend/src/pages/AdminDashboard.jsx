import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext.jsx";
import { AuthApi, apiRequest } from "../lib/api.js";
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

  // Users (unchanged)
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Borrowed books for the library (admin view)
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [borrowLoading, setBorrowLoading] = useState(false);
  const [borrowError, setBorrowError] = useState("");
  const [busyReturnId, setBusyReturnId] = useState(null);

  const navigate = useNavigate();
  const { logout, token, user: currentUser } = useAuth();

  // Fallback palette for pie segments
  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

  // ====== Loaders ======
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

  // UPDATED: load all borrowed books for admin
  const fetchBorrows = useCallback(async () => {
    if (!token) return;
    setBorrowLoading(true);
    setBorrowError("");
    try {
      // Use /borrows for admin to get all borrowed books
      const res = await apiRequest("/borrows", { token });
      const list =
        Array.isArray(res?.borrows) ? res.borrows :
        Array.isArray(res?.data) ? res.data :
        Array.isArray(res) ? res : [];
      setBorrowedBooks(list);
    } catch (e) {
      setBorrowError(e.message || "Failed to load borrowed books.");
    } finally {
      setBorrowLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (activeSection === "members" || activeSection === "dashboard") fetchUsers();
  }, [activeSection, fetchUsers]);

  // Load borrows whenever we visit Dashboard, Borrowed, or Reports (so charts are fresh)
  useEffect(() => {
    if (["dashboard", "borrowed", "reports"].includes(activeSection)) fetchBorrows();
  }, [activeSection, fetchBorrows]);

  // ====== Actions (Return) ======
  const returnBook = async (borrowId) => {
    if (!borrowId) return;
    try {
      setBusyReturnId(borrowId);
      await apiRequest(`/borrows/${borrowId}/return`, { method: "PATCH", token });
      await fetchBorrows(); // refresh
    } catch (e) {
      setBorrowError(e.message || "Failed to return book.");
    } finally {
      setBusyReturnId(null);
    }
  };

  // ====== Analytics derived from borrowedBooks ======
  const activeBorrows = useMemo(() => borrowedBooks.filter((b) => !b.returned_at), [borrowedBooks]);
  const returnedBorrows = useMemo(() => borrowedBooks.filter((b) => !!b.returned_at), [borrowedBooks]);

  const dueSoonCount = useMemo(() => {
    const soonTs = Date.now() + 3 * 24 * 60 * 60 * 1000;
    return activeBorrows.filter((b) => {
      if (!b.due_date) return false;
      const due = new Date(b.due_date).getTime();
      return due <= soonTs;
    }).length;
  }, [activeBorrows]);

  // Monthly trend (YYYY-MM)
  const monthlyTrend = useMemo(() => {
    const map = new Map(); // "2025-01" -> count
    borrowedBooks.forEach((br) => {
      if (!br.borrowed_at) return;
      const d = new Date(br.borrowed_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map.set(key, (map.get(key) || 0) + 1);
    });
    // Sort by date key
    const arr = Array.from(map.entries()).sort(([a], [b]) => (a > b ? 1 : -1));
    // Format X labels as short Month
    return arr.map(([key, count]) => {
      const [y, m] = key.split("-");
      const date = new Date(Number(y), Number(m) - 1, 1);
      return { month: date.toLocaleString(undefined, { month: "short", year: "2-digit" }), borrowed: count };
    });
  }, [borrowedBooks]);

  // Pie: Active vs Returned
  const statusBreakdown = useMemo(
    () => [
      { name: "Active", value: activeBorrows.length },
      { name: "Returned", value: returnedBorrows.length },
    ],
    [activeBorrows.length, returnedBorrows.length]
  );

  // Bar: Category counts
  const categoryCounts = useMemo(() => {
    const map = new Map();
    borrowedBooks.forEach((br) => {
      const cat = br.book?.category || "Uncategorized";
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [borrowedBooks]);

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
        const totalBorrowed = borrowedBooks.length;

        return (
          <div className="p-6 space-y-8">
            <h2 className="text-2xl font-bold text-gray-800">📊 Dashboard Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <StatCard label="Total Users" value={totalUsers} tone="blue" />
              <StatCard label="Admins" value={totalAdmins} tone="purple" />
              <StatCard label="Members" value={totalMembers} tone="green" />
              <StatCard label="Borrowed (All-time)" value={totalBorrowed} tone="orange" />
              <StatCard label="Due Soon (≤3d)" value={dueSoonCount} tone="red" />
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Monthly Borrowed Books</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={monthlyTrend.length ? monthlyTrend : [{ month: "—", borrowed: 0 }]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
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
            {error && <Banner type="error" message={error} />}
            {loading ? (
              <div className="text-center py-8 text-gray-600">Loading users...</div>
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
                            <td className="p-4"><div className="font-medium text-gray-900">{user.name}</div></td>
                            <td className="p-4 text-gray-600">{user.email}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 text-xs rounded-full ${user.role === "admin" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}`}>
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
          <div className="p-6 space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">📖 Borrowed Books</h2>
            {borrowError && <Banner type="error" message={borrowError} />}
            {borrowLoading ? (
              <div className="text-center py-10 text-gray-600">Loading borrowed books…</div>
            ) : borrowedBooks.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {borrowedBooks.map((br) => {
                  const b = br.book || {};
                  const returned = !!br.returned_at;
                  const overdue = !returned && br.due_date && new Date(br.due_date) < new Date();
                  return (
                    <div key={br.id} className="bg-white shadow rounded-lg p-4 flex flex-col">
                      <img
                        src={b.cover_url || "/default-book.jpg"}
                        onError={(e) => { e.currentTarget.src = "/default-book.jpg"; }}
                        alt={b.title || "Book Cover"}
                        className="h-44 w-full object-cover rounded mb-3"
                      />

                      <div className="flex items-center gap-2 mb-2">
                        <Badge label={returned ? "Returned" : "Borrowed"} />
                        {!returned && br.due_date && (
                          <Badge label={`Due: ${new Date(br.due_date).toLocaleDateString()}`} />
                        )}
                        {returned && <Badge label={`Returned: ${new Date(br.returned_at).toLocaleDateString()}`} />}
                        {overdue && <Badge label="Overdue" />}
                      </div>

                      <h3 className="text-lg font-semibold mb-1">{b.title || "Untitled"}</h3>
                      <p className="text-gray-600 mb-1">by {b.author || "Unknown"}</p>
                      <p className="text-gray-600 mb-1">Borrowed by: {br.user_name || "Unknown"}</p>

                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-700 mb-3">
                        <InfoRow label="ISBN" value={b.isbn || "—"} />
                        <InfoRow label="Category" value={b.category || "—"} />
                        <InfoRow label="Publisher" value={b.publisher || "—"} />
                        <InfoRow label="Year" value={b.published_year ?? "—"} />
                        <InfoRow label="Borrowed" value={br.borrowed_at ? new Date(br.borrowed_at).toLocaleDateString() : "—"} />
                        <InfoRow label="Status" value={returned ? "✅ Returned" : overdue ? "⚠️ Overdue" : "⏳ Not Returned"} />
                      </div>

                      {!returned && (
                        <button
                          onClick={() => returnBook(br.id)}
                          disabled={busyReturnId === br.id}
                          className={`mt-auto px-4 py-2 rounded-lg text-white ${busyReturnId === br.id ? "bg-green-400 cursor-wait" : "bg-green-600 hover:bg-green-700"}`}
                        >
                          {busyReturnId === br.id ? "Returning..." : "Return Book"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState title="No borrowed books" subtitle="No borrowed books found in the library." />
            )}
          </div>
        );

      case "reports":
        return (
          <div className="p-6 space-y-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">📈 Reports & Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard label="Active Borrows" value={activeBorrows.length} tone="purple" icon={<Clock className="h-5 w-5" />} />
              <StatCard label="Returned" value={returnedBorrows.length} tone="green" icon={<CheckCircle className="h-5 w-5" />} />
              <StatCard label="Due ≤ 3 days" value={dueSoonCount} tone="red" icon={<AlertTriangle className="h-5 w-5" />} />
              <StatCard label="Total Borrows" value={borrowedBooks.length} tone="blue" />
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Monthly Borrowed Books</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={monthlyTrend.length ? monthlyTrend : [{ month: "—", borrowed: 0 }]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="borrowed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Status Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={statusBreakdown} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
                    {statusBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Borrows by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ReBarChart data={categoryCounts.length ? categoryCounts : [{ name: "—", value: 0 }]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-2">Analyst’s Note</h3>
              <p className="text-gray-700">
                We currently track <strong>{borrowedBooks.length}</strong> total borrow events.{" "}
                <strong>{activeBorrows.length}</strong> are active, with{" "}
                <strong>{dueSoonCount}</strong> due in the next three days. Category activity shows
                {categoryCounts.length ? ` peak interest in “${[...categoryCounts].sort((a,b)=>b.value-a.value)[0].name}”.` : " limited recent activity."}
              </p>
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
                  {[ // unchanged sample
                    { id: 1, user: "Alice", book: "React Basics", amount: "$5", method: "Card", date: "2025-08-01" },
                    { id: 2, user: "Bob", book: "Flask API", amount: "$7", method: "Cash", date: "2025-08-05" },
                    { id: 3, user: "Charlie", book: "SQL Mastery", amount: "$10", method: "Mpesa", date: "2025-08-10" },
                  ].map((tx) => (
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
          <SidebarBtn active={activeSection === "dashboard"} onClick={() => setActiveSection("dashboard")} icon={<LayoutDashboard className="mr-2 h-5 w-5" />} label="Dashboard" />
          <SidebarBtn active={activeSection === "books"} onClick={() => setActiveSection("books")} icon={<Book className="mr-2 h-5 w-5" />} label="Books" />
          <SidebarBtn active={activeSection === "members"} onClick={() => setActiveSection("members")} icon={<Users className="mr-2 h-5 w-5" />} label="Members" />
          <SidebarBtn active={activeSection === "borrowed"} onClick={() => setActiveSection("borrowed")} icon={<ClipboardList className="mr-2 h-5 w-5" />} label="Borrowed" />
          <SidebarBtn active={activeSection === "reports"} onClick={() => setActiveSection("reports")} icon={<BarChart3 className="mr-2 h-5 w-5" />} label="Reports" />
          <SidebarBtn active={activeSection === "transactions"} onClick={() => setActiveSection("transactions")} icon={<CreditCard className="mr-2 h-5 w-5" />} label="Transactions" />
          <SidebarBtn active={activeSection === "settings"} onClick={() => setActiveSection("settings")} icon={<Settings className="mr-2 h-5 w-5" />} label="Settings" />
        </nav>
        <div className="p-4 border-t">
          <button
            onClick={() => { logout(); navigate("/admin/login", { replace: true }); }}
            className="flex items-center w-full p-2 rounded-lg hover:bg-red-100 text-red-600"
          >
            <LogOut className="mr-2 h-5 w-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <div className="sticky top-0 z-10">
          <Navbar />
        </div>
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}

/* ===================== Small Reusable Bits ===================== */
function SidebarBtn({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${active ? "bg-blue-200 font-semibold" : ""}`}>
      {icon}
      {label}
    </button>
  );
}

function Badge({ label }) {
  return <span className="px-2 py-0.5 rounded-full bg-gray-100 border text-xs">{label}</span>;
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-500">{label}:</span>
      <span className="text-gray-800">{String(value)}</span>
    </div>
  );
}

function Banner({ type = "success", message }) {
  const color = type === "error" ? "bg-red-50 text-red-700 border-red-200" : "bg-green-50 text-green-700 border-green-200";
  return <div className={`mb-4 border rounded-lg px-3 py-2 ${color}`}>{message}</div>;
}

function StatCard({ label, value, icon, tone = "blue" }) {
  const toneMap = {
    blue: "text-blue-600 bg-blue-50",
    green: "text-green-600 bg-green-50",
    purple: "text-purple-600 bg-purple-50",
    orange: "text-orange-600 bg-orange-50",
    red: "text-red-600 bg-red-50",
    gray: "text-gray-600 bg-gray-50",
  };
  const color = toneMap[tone] || toneMap.blue;
  return (
    <div className="bg-white p-5 rounded-xl shadow-md">
      <div className={`inline-flex items-center gap-2 px-2 py-1 rounded ${color}`}>
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <div className="text-3xl font-bold mt-3">{value}</div>
    </div>
  );
}

function EmptyState({ title, subtitle }) {
  return (
    <div className="text-center text-gray-500 bg-white rounded-xl shadow p-10">
      <div className="text-lg font-semibold text-gray-700">{title}</div>
      <div className="text-gray-500">{subtitle}</div>
    </div>
  );
}