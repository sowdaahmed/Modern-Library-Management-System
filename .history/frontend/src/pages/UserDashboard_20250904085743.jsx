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
      const res = await apiRequest("/borrows/me", { token }); // ✅ FIXED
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
        // (unchanged from your code except borrowBook call)
        return (
          <div className="p-6">
            {/* ... your Borrow Books UI unchanged ... */}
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
      {/* Sidebar (unchanged) */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        {/* ... sidebar unchanged ... */}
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
