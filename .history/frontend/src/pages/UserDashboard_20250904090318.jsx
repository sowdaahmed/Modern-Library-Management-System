import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Book,
  BarChart3,
  LogOut,
  Search,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

export default function UserDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const navigate = useNavigate();
  const { logout, token } = useAuth();

  // 📚 Books state
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedBook, setSelectedBook] = useState(null);

  // 🔹 Borrowed books state
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loadingBorrowed, setLoadingBorrowed] = useState(false);

  // 🔹 Load books from backend
  const loadBooks = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        `/books?page=${page}${q ? `&q=${encodeURIComponent(q)}` : ""}`,
        token ? { token } : {}
      );
      setBooks(res.books || []);
      setTotalPages(res.total_pages || 1);
    } catch (err) {
      console.error("Failed to load books:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Load borrowed books
  const loadBorrowedBooks = async () => {
    setLoadingBorrowed(true);
    try {
      const res = await apiRequest("/borrows/me", { token }); // ✅ fixed
      setBorrowedBooks(res.borrows || []);
    } catch (err) {
      console.error("Failed to load borrowed books:", err);
    } finally {
      setLoadingBorrowed(false);
    }
  };

  useEffect(() => {
    if (activeSection === "borrow") {
      loadBooks();
    }
    if (activeSection === "view") {
      loadBorrowedBooks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterCategory, activeSection]);

  // 🔹 Borrow function
  const borrowBook = async (bookId) => {
    try {
      const res = await apiRequest(`/books/${bookId}/borrow`, {
        method: "POST",
        token,
      });
      if (res.borrow) {
        alert("Book borrowed successfully!");
        setSelectedBook(null);
        loadBooks();
        loadBorrowedBooks();
      } else {
        alert(res.message || "Failed to borrow book.");
      }
    } catch (err) {
      alert("Error borrowing book.");
      console.error(err);
    }
  };

  // 🔹 Return function
  const returnBook = async (borrowId) => {
    try {
      const res = await apiRequest(`/borrows/${borrowId}/return`, {
        method: "PATCH",
        token,
      });
      if (res.borrow) {
        alert("Book returned successfully!");
        loadBorrowedBooks();
        loadBooks();
      } else {
        alert(res.message || "Failed to return book.");
      }
    } catch (err) {
      alert("Error returning book.");
      console.error(err);
    }
  };

  // 🔹 Filter books by category
  const filteredBooks = books.filter((b) =>
    filterCategory ? b.category === filterCategory : true
  );

  // 📌 Render Section Content
  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              📊 Dashboard
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {borrowedBooks.filter((b) => !b.returned_at).length}
                </div>
                <div className="text-gray-600">Books Borrowed</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {borrowedBooks.filter((b) => b.returned_at).length}
                </div>
                <div className="text-gray-600">Books Returned</div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {
                    borrowedBooks.filter(
                      (b) =>
                        !b.returned_at &&
                        new Date(b.due_date) <
                          new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
                    ).length
                  }
                </div>
                <div className="text-gray-600">Books Due Soon</div>
              </div>
            </div>
          </div>
        );

      case "borrow":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              📚 Borrow Books
            </h2>

            <div className="bg-white rounded-xl shadow-md p-6">
              {/* Search + Filters */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div className="relative w-full md:w-1/3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search title, author, ISBN..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && loadBooks()}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">All Categories</option>
                  <option value="Programming">Programming</option>
                  <option value="Databases">Databases</option>
                  <option value="Science">Science</option>
                  <option value="Fiction">Fiction</option>
                </select>
              </div>

              {/* Books Grid */}
              {loading ? (
                <div className="text-center text-gray-500">Loading books...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredBooks.map((book) => (
                    <div
                      key={book.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow flex flex-col"
                    >
                      <img
                        src={book.cover_url || "/default-book.jpg"}
                        alt={book.title}
                        className="h-40 w-full object-cover rounded mb-3"
                      />
                      <h3 className="font-semibold text-lg mb-1 truncate">
                        {book.title}
                      </h3>
                      <p className="text-gray-600 mb-2">by {book.author}</p>
                      <p className="text-sm text-gray-500 mb-3">
                        {book.category || "Uncategorized"}
                      </p>

                      <button
                        className={`mt-auto w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                          book.copies_available > 0
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }`}
                        disabled={book.copies_available === 0}
                        onClick={() => setSelectedBook(book)}
                      >
                        {book.copies_available > 0
                          ? "Borrow"
                          : "Not Available"}
                      </button>
                    </div>
                  ))}
                  {filteredBooks.length === 0 && !loading && (
                    <div className="col-span-full text-center text-gray-500">
                      No books found.
                    </div>
                  )}
                </div>
              )}

              {/* Pagination */}
              <div className="flex justify-center items-center gap-3 mt-6">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50"
                >
                  Prev
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => (p < totalPages ? p + 1 : p))}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Borrow Modal */}
            {selectedBook && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
                  <h2 className="text-xl font-bold">{selectedBook.title}</h2>
                  <p className="text-gray-700">Author: {selectedBook.author}</p>
                  <p className="text-gray-700">
                    Category: {selectedBook.category}
                  </p>
                  <p className="text-gray-700">
                    Publisher: {selectedBook.publisher}
                  </p>
                  <p className="text-gray-600 mt-2">
                    {selectedBook.description || "No description"}
                  </p>
                  <p className="text-gray-800 mt-3 font-medium">
                    📅 Due date:{" "}
                    {new Date(
                      Date.now() + 14 * 24 * 60 * 60 * 1000
                    ).toLocaleDateString()}
                  </p>

                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      onClick={() => setSelectedBook(null)}
                      className="px-4 py-2 bg-gray-400 text-white rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => borrowBook(selectedBook.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                    >
                      Confirm Borrow
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case "view":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              📖 My Borrowed Books
            </h2>

            {loadingBorrowed ? (
              <div className="text-center text-gray-500">Loading...</div>
            ) : borrowedBooks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {borrowedBooks.map((borrow) => (
                  <div
                    key={borrow.id}
                    className="bg-white shadow rounded-lg p-4 flex flex-col"
                  >
                    <h3 className="text-lg font-semibold mb-1">
                      {borrow.book?.title}
                    </h3>
                    <p className="text-gray-600 mb-1">
                      by {borrow.book?.author}
                    </p>
                    <p className="text-sm text-gray-500 mb-1">
                      Borrowed at:{" "}
                      {new Date(borrow.borrowed_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-500 mb-1">
                      Due date:{" "}
                      {borrow.due_date
                        ? new Date(borrow.due_date).toLocaleDateString()
                        : "Not set"}
                    </p>
                    <p className="text-sm text-gray-500 mb-3">
                      Status:{" "}
                      {borrow.returned_at ? "✅ Returned" : "⏳ Not Returned"}
                    </p>

                    {!borrow.returned_at && (
                      <button
                        onClick={() => returnBook(borrow.id)}
                        className="mt-auto px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Return Book
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500">
                You haven’t borrowed any books yet.
              </div>
            )}
          </div>
        );

      default:
        return <div className="p-6">Select an option from sidebar</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-4 text-xl font-bold border-b">📚 User Dashboard</div>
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
            onClick={() => setActiveSection("borrow")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "borrow" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <BookOpen className="mr-2 h-5 w-5" /> Borrow Books
          </button>
          <button
            onClick={() => setActiveSection("view")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "view" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <Book className="mr-2 h-5 w-5" /> View Books
          </button>
          <button
            onClick={() => setActiveSection("analytics")}
            className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
              activeSection === "analytics" ? "bg-blue-200 font-semibold" : ""
            }`}
          >
            <BarChart3 className="mr-2 h-5 w-5" /> Analytics
          </button>
        </nav>
        <div className="p-4 border-t">
          <button
            onClick={() => {
              logout();
              navigate("/", { replace: true });
            }}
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
