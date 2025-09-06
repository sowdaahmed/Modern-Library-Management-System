import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Book,
  BarChart3,
  LogOut,
  Search,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Filter,
  Layers,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

/**
 * UserDashboard.jsx
 * ------------------------------------------------------------
 * This file keeps your existing structure and adds the missing
 * functionality for:
 *   - Viewing ALL books (View Books)
 *   - Viewing YOUR borrowed books (My Borrowed)
 *   - Borrowing + Returning a book
 *   - Search, filter, sort and pagination
 *   - Extra UX: skeletons, empty states, small analytics
 *
 * Endpoints expected from the backend:
 *   GET  /api/books?page=1&q=foo
 *   POST /api/books/:bookId/borrow
 *   GET  /api/borrows/me
 *   PATCH /api/borrows/:borrowId/return
 *
 * Everything below is client-side only and can be pasted as-is.
 */

export default function UserDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const navigate = useNavigate();
  const { logout, token } = useAuth();

  // 📚 Books state (All books)
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAvailable, setFilterAvailable] = useState("any"); // any | available | unavailable
  const [sortBy, setSortBy] = useState("title_asc"); // title_asc | title_desc | newest | oldest | available_desc
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // For the quick-look modal when borrowing
  const [selectedBook, setSelectedBook] = useState(null);

  // 🔹 Borrowed books state (current user's borrows)
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loadingBorrowed, setLoadingBorrowed] = useState(false);

  // ------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------

  const resetPagination = () => {
    setPage(1);
  };

  const applyClientSorting = useCallback(
    (list) => {
      // local sorting for client polish – backend may already sort
      const copy = [...list];
      switch (sortBy) {
        case "title_asc":
          copy.sort((a, b) => a.title.localeCompare(b.title));
          break;
        case "title_desc":
          copy.sort((a, b) => b.title.localeCompare(a.title));
          break;
        case "newest":
          copy.sort((a, b) => (b.published_year || 0) - (a.published_year || 0));
          break;
        case "oldest":
          copy.sort((a, b) => (a.published_year || 0) - (b.published_year || 0));
          break;
        case "available_desc":
          copy.sort(
            (a, b) => (b.copies_available || 0) - (a.copies_available || 0)
          );
          break;
        default:
          break;
      }
      return copy;
    },
    [sortBy]
  );

  const applyClientFilters = useCallback(
    (list) => {
      let filtered = list;
      if (filterCategory) {
        filtered = filtered.filter((b) => b.category === filterCategory);
      }
      if (filterAvailable === "available") {
        filtered = filtered.filter((b) => (b.copies_available || 0) > 0);
      } else if (filterAvailable === "unavailable") {
        filtered = filtered.filter((b) => (b.copies_available || 0) <= 0);
      }
      return filtered;
    },
    [filterCategory, filterAvailable]
  );

  // ------------------------------------------------------------
  // Data Loaders
  // ------------------------------------------------------------

  // 🔹 Load ALL books from backend
  const loadBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("page_size", pageSize);
      if (q) params.set("q", q);

      // Keeping your API contract
      const res = await apiRequest(
        `/books?${params.toString()}`,
        token ? { token } : {}
      );

      const raw = res.books || [];
      setTotalPages(res.total_pages || 1);

      // client filters + sorting (optional polish)
      const filtered = applyClientFilters(raw);
      const sorted = applyClientSorting(filtered);

      // NOTE: Server also paginates; after client filtering we keep the current page
      setBooks(sorted);
    } catch (err) {
      console.error("Failed to load books:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Load MY borrowed books
  const loadBorrowedBooks = async () => {
    setLoadingBorrowed(true);
    try {
      const res = await apiRequest("/borrows/me", { token });
      setBorrowedBooks(res.borrows || []);
    } catch (err) {
      console.error("Failed to load borrowed books:", err);
    } finally {
      setLoadingBorrowed(false);
    }
  };

  // ------------------------------------------------------------
  // Effects
  // ------------------------------------------------------------

  // Load based on section
  useEffect(() => {
    if (activeSection === "borrow" || activeSection === "view") {
      loadBooks();
    }
    if (activeSection === "myBorrows" || activeSection === "dashboard") {
      loadBorrowedBooks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filterCategory, filterAvailable, sortBy, activeSection]);

  // If search query changes, reset page
  useEffect(() => {
    resetPagination();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // ------------------------------------------------------------
  // Actions
  // ------------------------------------------------------------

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

  // ------------------------------------------------------------
  // Derived Values
  // ------------------------------------------------------------

  const categories = useMemo(() => {
    const set = new Set(
      (books || [])
        .map((b) => b.category)
        .filter(Boolean)
        .map((s) => String(s))
    );
    return ["", ...Array.from(set)].slice(0, 30); // avoid very long lists
  }, [books]);

  const borrowedOpen = borrowedBooks.filter((b) => !b.returned_at);
  const borrowedReturned = borrowedBooks.filter((b) => !!b.returned_at);
  const dueSoonCount = borrowedOpen.filter((b) => {
    if (!b.due_date) return false;
    const due = new Date(b.due_date).getTime();
    const soon = Date.now() + 3 * 24 * 60 * 60 * 1000;
    return due <= soon;
  }).length;

  // ------------------------------------------------------------
  // Sections
  // ------------------------------------------------------------

  const renderDashboard = () => {
    return (
      <div className="p-6">
        <SectionHeader
          title="📊 Dashboard"
          subtitle="Quick overview of your reading activity."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            label="Books Borrowed"
            value={borrowedOpen.length}
            icon={<BookOpen className="h-5 w-5" />}
            badge="Active"
            tone="blue"
          />
          <StatCard
            label="Books Returned"
            value={borrowedReturned.length}
            icon={<CheckCircle className="h-5 w-5" />}
            badge="Completed"
            tone="green"
          />
          <StatCard
            label="Books Due Soon"
            value={dueSoonCount}
            icon={<AlertTriangle className="h-5 w-5" />}
            badge="Within 3 days"
            tone="purple"
          />
        </div>

        {/* Recent Borrows */}
        <div className="mt-8 bg-white rounded-xl shadow-md">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold">Recent Borrows</h3>
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <RefreshCcw className="h-4 w-4" /> auto-updates
            </div>
          </div>
          <div className="divide-y">
            {loadingBorrowed ? (
              <>
                <RowSkeleton />
                <RowSkeleton />
                <RowSkeleton />
              </>
            ) : borrowedBooks.length ? (
              borrowedBooks.slice(0, 5).map((br) => (
                <div
                  key={br.id}
                  className="p-4 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {br.book?.title || "Untitled"}
                    </div>
                    <div className="text-sm text-gray-500 truncate">
                      by {br.book?.author || "Unknown"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-700">
                      Borrowed:{" "}
                      {br.borrowed_at
                        ? new Date(br.borrowed_at).toLocaleDateString()
                        : "-"}
                    </div>
                    <div className="text-sm text-gray-500">
                      Due:{" "}
                      {br.due_date
                        ? new Date(br.due_date).toLocaleDateString()
                        : "-"}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                You haven’t borrowed any books yet.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderBorrow = () => {
    // (keeps your layout, adds filters and modal)
    return (
      <div className="p-6">
        <SectionHeader
          title="📚 Borrow Books"
          subtitle="Browse available titles and borrow instantly."
        />

        <div className="bg-white rounded-xl shadow-md p-6">
          {/* Search + Filters */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="relative w-full md:w-[40%]">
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

            <div className="flex gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
                <Filter className="h-4 w-4 text-gray-400" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="outline-none bg-transparent"
                >
                  {categories.map((c) => (
                    <option key={c || "all"} value={c}>
                      {c ? c : "All Categories"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
                <Layers className="h-4 w-4 text-gray-400" />
                <select
                  value={filterAvailable}
                  onChange={(e) => setFilterAvailable(e.target.value)}
                  className="outline-none bg-transparent"
                >
                  <option value="any">Any availability</option>
                  <option value="available">Available only</option>
                  <option value="unavailable">Not available</option>
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
                <CalendarDays className="h-4 w-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="outline-none bg-transparent"
                >
                  <option value="title_asc">Title A→Z</option>
                  <option value="title_desc">Title Z→A</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="available_desc">Most available</option>
                </select>
              </div>
            </div>
          </div>

          {/* Books Grid */}
          {loading ? (
            <GridSkeleton />
          ) : books.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  actionLabel={
                    (book.copies_available || 0) > 0 ? "Borrow" : "Not Available"
                  }
                  actionDisabled={(book.copies_available || 0) === 0}
                  onAction={() => setSelectedBook(book)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No books found"
              subtitle="Try a different search or clear your filters."
            />
          )}

          {/* Pagination */}
          <Pagination
            className="mt-6"
            page={page}
            totalPages={totalPages}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => (p < totalPages ? p + 1 : p))}
            pageSize={pageSize}
            onPageSize={(n) => setPageSize(n)}
          />
        </div>

        {/* Borrow Modal */}
        {selectedBook && (
          <BorrowModal
            book={selectedBook}
            onClose={() => setSelectedBook(null)}
            onConfirm={() => borrowBook(selectedBook.id)}
          />
        )}
      </div>
    );
  };

  const renderViewAll = () => {
    // "View Books" = show every book (read-only, no modal)
    return (
      <div className="p-6">
        <SectionHeader
          title="📚 All Books"
          subtitle="Browse the full catalog."
        />

        <div className="bg-white rounded-xl shadow-md p-6">
          {/* Simple search/header bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="relative w-full md:w-[40%]">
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

            <div className="flex gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
                <Filter className="h-4 w-4 text-gray-400" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="outline-none bg-transparent"
                >
                  {categories.map((c) => (
                    <option key={c || "all"} value={c}>
                      {c ? c : "All Categories"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
                <Layers className="h-4 w-4 text-gray-400" />
                <select
                  value={filterAvailable}
                  onChange={(e) => setFilterAvailable(e.target.value)}
                  className="outline-none bg-transparent"
                >
                  <option value="any">Any availability</option>
                  <option value="available">Available only</option>
                  <option value="unavailable">Not available</option>
                </select>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
                <CalendarDays className="h-4 w-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="outline-none bg-transparent"
                >
                  <option value="title_asc">Title A→Z</option>
                  <option value="title_desc">Title Z→A</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="available_desc">Most available</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <GridSkeleton />
          ) : books.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  // read-only view (no action button)
                  hideAction
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No books available"
              subtitle="The library is currently empty or filtered out."
            />
          )}

          <Pagination
            className="mt-6"
            page={page}
            totalPages={totalPages}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => (p < totalPages ? p + 1 : p))}
            pageSize={pageSize}
            onPageSize={(n) => setPageSize(n)}
          />
        </div>
      </div>
    );
  };

  const renderMyBorrows = () => {
    return (
      <div className="p-6">
        <SectionHeader
          title="📖 My Borrowed Books"
          subtitle="Track what you’ve borrowed and return when done."
        />

        {loadingBorrowed ? (
          <GridSkeleton />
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
                <p className="text-gray-600 mb-1">by {borrow.book?.author}</p>
                <p className="text-sm text-gray-500 mb-1">
                  Borrowed at:{" "}
                  {borrow.borrowed_at
                    ? new Date(borrow.borrowed_at).toLocaleDateString()
                    : "—"}
                </p>
                <p className="text-sm text-gray-500 mb-1">
                  Due date:{" "}
                  {borrow.due_date
                    ? new Date(borrow.due_date).toLocaleDateString()
                    : "Not set"}
                </p>
                <p className="text-sm text-gray-500 mb-3">
                  Status: {borrow.returned_at ? "✅ Returned" : "⏳ Not Returned"}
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
          <EmptyState
            title="No borrowed books"
            subtitle="You haven’t borrowed any books yet."
          />
        )}
      </div>
    );
  };

  const renderAnalytics = () => {
    // A simple analytic summary with derived numbers
    return (
      <div className="p-6">
        <SectionHeader
          title="📈 Analytics"
          subtitle="A lightweight overview of your borrowing behavior."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            label="Total Borrows"
            value={borrowedBooks.length}
            icon={<Book className="h-5 w-5" />}
            badge="All time"
            tone="blue"
          />
          <StatCard
            label="Returned"
            value={borrowedReturned.length}
            icon={<CheckCircle className="h-5 w-5" />}
            badge="Completed"
            tone="green"
          />
          <StatCard
            label="Currently Borrowed"
            value={borrowedOpen.length}
            icon={<Clock className="h-5 w-5" />}
            badge="Active"
            tone="purple"
          />
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-md">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold">Due Dates</h3>
            <span className="text-sm text-gray-500">
              Next 10 upcoming due dates
            </span>
          </div>
          <div className="divide-y">
            {borrowedOpen.length ? (
              borrowedOpen
                .slice()
                .sort(
                  (a, b) =>
                    new Date(a.due_date || 0).getTime() -
                    new Date(b.due_date || 0).getTime()
                )
                .slice(0, 10)
                .map((br) => (
                  <div
                    key={br.id}
                    className="p-4 flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">
                        {br.book?.title}
                      </div>
                      <div className="text-sm text-gray-500 truncate">
                        by {br.book?.author}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-700">
                        Due:{" "}
                        {br.due_date
                          ? new Date(br.due_date).toLocaleDateString()
                          : "—"}
                      </div>
                    </div>
                  </div>
                ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No upcoming due books.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 📌 Render Section Content (router-like)
  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return renderDashboard();

      case "borrow":
        return renderBorrow();

      case "view":
        // All books (read-only)
        return renderViewAll();

      case "myBorrows":
        // Your borrowed books
        return renderMyBorrows();

      case "analytics":
        return renderAnalytics();

      default:
        return <div className="p-6">Select an option from sidebar</div>;
    }
  };

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-4 text-xl font-bold border-b">📚 User Dashboard</div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarButton
            active={activeSection === "dashboard"}
            onClick={() => setActiveSection("dashboard")}
            icon={<LayoutDashboard className="mr-2 h-5 w-5" />}
            label="Dashboard"
          />
          <SidebarButton
            active={activeSection === "borrow"}
            onClick={() => setActiveSection("borrow")}
            icon={<BookOpen className="mr-2 h-5 w-5" />}
            label="Borrow Books"
          />
          <SidebarButton
            active={activeSection === "myBorrows"}
            onClick={() => setActiveSection("myBorrows")}
            icon={<Book className="mr-2 h-5 w-5" />}
            label="My Borrowed"
          />
          <SidebarButton
            active={activeSection === "view"}
            onClick={() => setActiveSection("view")}
            icon={<Book className="mr-2 h-5 w-5" />}
            label="View Books"
          />
          <SidebarButton
            active={activeSection === "analytics"}
            onClick={() => setActiveSection("analytics")}
            icon={<BarChart3 className="mr-2 h-5 w-5" />}
            label="Analytics"
          />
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

/* ============================================================================
 * Reusable UI Components (kept local to this file for convenience)
 * ==========================================================================*/

function SidebarButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${
        active ? "bg-blue-200 font-semibold" : ""
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
      {subtitle && <p className="text-gray-500">{subtitle}</p>}
    </div>
  );
}

function StatCard({ label, value, icon, badge, tone = "blue" }) {
  const toneMap = {
    blue: "text-blue-600 bg-blue-50",
    green: "text-green-600 bg-green-50",
    purple: "text-purple-600 bg-purple-50",
    gray: "text-gray-600 bg-gray-50",
  };
  const color = toneMap[tone] || toneMap.blue;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <div className={`inline-flex items-center gap-2 px-2 py-1 rounded ${color}`}>
        {icon}
        <span className="text-xs font-medium">{badge}</span>
      </div>
      <div className="text-3xl font-bold mt-3 mb-2">{value}</div>
      <div className="text-gray-600">{label}</div>
    </div>
  );
}

function BookCard({ book, actionLabel, actionDisabled, onAction, hideAction }) {
  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow flex flex-col bg-white">
      <img
        src={book.cover_url || "/default-book.jpg"}
        alt={book.title}
        className="h-40 w-full object-cover rounded mb-3"
      />
      <h3 className="font-semibold text-lg mb-1 truncate">{book.title}</h3>
      <p className="text-gray-600 mb-1 truncate">by {book.author}</p>
      <p className="text-sm text-gray-500 mb-2 truncate">
        {book.category || "Uncategorized"}
      </p>
      <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-3">
        <Badge label={`ISBN: ${book.isbn || "—"}`} />
        <Badge
          label={`Available: ${book.copies_available ?? 0}/${
            book.copies_total ?? 0
          }`}
        />
        {book.published_year ? (
          <Badge label={`Year: ${book.published_year}`} />
        ) : null}
      </div>
      <p className="text-sm text-gray-500 line-clamp-2 mb-3">
        {book.description || "No description"}
      </p>

      {!hideAction && (
        <button
          className={`mt-auto w-full py-2 px-4 rounded-lg font-medium transition-colors ${
            actionDisabled
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
          disabled={actionDisabled}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function Badge({ label }) {
  return (
    <span className="px-2 py-0.5 rounded-full bg-gray-100 border">{label}</span>
  );
}

function Pagination({
  page,
  totalPages,
  onPrev,
  onNext,
  className = "",
  pageSize,
  onPageSize,
}) {
  return (
    <div
      className={`flex flex-col md:flex-row items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={page === 1}
          className="px-3 py-2 bg-gray-200 rounded-lg disabled:opacity-50 inline-flex items-center gap-2"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <span className="text-sm">
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>
        <button
          onClick={onNext}
          disabled={page === totalPages}
          className="px-3 py-2 bg-gray-200 rounded-lg disabled:opacity-50 inline-flex items-center gap-2"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">Items per page</span>
        <select
          value={pageSize}
          onChange={(e) => onPageSize(Number(e.target.value))}
          className="border rounded-lg px-2 py-1"
        >
          {[6, 12, 18, 24].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function BorrowModal({ book, onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold">{book.title}</h2>
        <p className="text-gray-700">Author: {book.author}</p>
        <p className="text-gray-700">Category: {book.category || "—"}</p>
        <p className="text-gray-700">Publisher: {book.publisher || "—"}</p>
        <p className="text-gray-600 mt-2">
          {book.description || "No description"}
        </p>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Confirm Borrow
          </button>
        </div>
      </div>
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

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="border rounded-lg p-4 bg-white animate-pulse space-y-3"
        >
          <div className="h-40 w-full bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-1/2" />
          <div className="h-3 bg-gray-200 rounded w-2/3" />
          <div className="h-8 bg-gray-200 rounded" />
        </div>
      ))}
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="p-4 flex items-center justify-between animate-pulse">
      <div className="min-w-0 w-2/3">
        <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/3" />
      </div>
      <div className="w-1/3 text-right">
        <div className="h-3 bg-gray-200 rounded w-1/2 ml-auto mb-2" />
        <div className="h-3 bg-gray-200 rounded w-1/3 ml-auto" />
      </div>
    </div>
  );
}
