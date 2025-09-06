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

// Charts
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from "recharts";

export default function UserDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const navigate = useNavigate();
  const { logout, token } = useAuth();

  useEffect(() => {
    if (!token) navigate("/login", { replace: true });
  }, [token, navigate]);

  // Catalog state
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAvailable, setFilterAvailable] = useState("any");
  const [sortBy, setSortBy] = useState("title_asc");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  const [selectedBook, setSelectedBook] = useState(null);

  // Borrows state
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loadingBorrowed, setLoadingBorrowed] = useState(false);

  // Inline banner
  const [banner, setBanner] = useState(null); // {type, msg}

  // Helpers
  const resetPagination = () => setPage(1);

  const applyClientSorting = useCallback(
    (list) => {
      const copy = [...list];
      switch (sortBy) {
        case "title_asc":
          copy.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
          break;
        case "title_desc":
          copy.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
          break;
        case "newest":
          copy.sort((a, b) => (b.published_year || 0) - (a.published_year || 0));
          break;
        case "oldest":
          copy.sort((a, b) => (a.published_year || 0) - (b.published_year || 0));
          break;
        case "available_desc":
          copy.sort((a, b) => (b.copies_available || 0) - (a.copies_available || 0));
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
      if (filterCategory) filtered = filtered.filter((b) => String(b.category || "") === filterCategory);
      if (filterAvailable === "available") filtered = filtered.filter((b) => (b.copies_available || 0) > 0);
      else if (filterAvailable === "unavailable") filtered = filtered.filter((b) => (b.copies_available || 0) <= 0);
      return filtered;
    },
    [filterCategory, filterAvailable]
  );

  const [allCats, setAllCats] = useState([]);

  // Loaders
  const loadBooks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("page_size", pageSize);
      if (q) params.set("q", q);

      const res = await apiRequest(`/books?${params.toString()}`, token ? { token } : {});
      const raw = res?.books || [];
      setTotalPages(res?.total_pages || 1);
      if (page === 1) {
        const set = new Set(raw.map((b) => b?.category).filter(Boolean).map(String));
        setAllCats(["", ...Array.from(set)].slice(0, 30));
      }
      setBooks(applyClientSorting(applyClientFilters(raw)));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // >>> UPDATED: resilient shape handling const loadBorrowedBooks = async () => {
    setLoadingBorrowed(true);
    try {
      const res = await apiRequest("/api/borrows/me", { token }); // <-- UPDATED URL
      const list =
        Array.isArray(res?.borrows) ? res.borrows :
        Array.isArray(res?.data) ? res.data :
        Array.isArray(res) ? res : [];
      setBorrowedBooks(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBorrowed(false);
    }
  };

  // Effects
  useEffect(() => {
    if (activeSection === "borrow" || activeSection === "view") loadBooks();
    if (["myBorrows", "dashboard", "analytics"].includes(activeSection)) loadBorrowedBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filterCategory, filterAvailable, sortBy, activeSection]);

  useEffect(() => {
    resetPagination();
    if (activeSection === "borrow" || activeSection === "view") {
      const t = setTimeout(loadBooks, 300);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // Real-time refresh borrows
  useEffect(() => {
    if (!["myBorrows", "dashboard", "analytics"].includes(activeSection)) return;
    const id = setInterval(loadBorrowedBooks, 30000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  // Auto-hide banner
  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 2500);
    return () => clearTimeout(t);
  }, [banner]);

  // Actions
  const [busyBorrowId, setBusyBorrowId] = useState(null);
  const [busyReturnId, setBusyReturnId] = useState(null);

  // Compute default due date (aka expected return date) = 14 days from now
  const defaultDueDateISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString();
  }, []);

  // >>> UPDATED: redirect + optimistic update
  const borrowBook = async (bookId) => {
    try {
      if (busyBorrowId) return;
      setBusyBorrowId(bookId);

      const payload = { due_date: defaultDueDateISO };
      const res = await apiRequest(`/books/${bookId}/borrow`, {
        method: "POST",
        token,
        body: payload,
      });

      const newBorrow = res?.borrow ?? res?.data ?? null;

      if (newBorrow) {
        setSelectedBook(null);
        setBanner({ type: "success", msg: "Book borrowed successfully." });

        // 1) Go to "My Borrowed Books" immediately
        setActiveSection("myBorrows");

        // 2) Optimistic update so the card shows right away
        setBorrowedBooks((prev) =>
          newBorrow && !prev.find((b) => b.id === newBorrow.id) ? [newBorrow, ...prev] : prev
        );

        // 3) Refresh in background to stay in sync
        loadBorrowedBooks();
        loadBooks();
        try {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch {}
      } else {
        setBanner({ type: "error", msg: res?.message || "Failed to borrow book." });
      }
    } catch (e) {
      setBanner({ type: "error", msg: e.message || "Error borrowing book." });
    } finally {
      setBusyBorrowId(null);
    }
  };

  const returnBook = async (borrowId) => {
    try {
      setBusyReturnId(borrowId);
      const res = await apiRequest(`/borrows/${borrowId}/return`, {
        method: "PATCH",
        token,
      });
      if (res?.borrow) {
        setBanner({ type: "success", msg: "Book returned successfully." });
        loadBorrowedBooks();
        loadBooks();
      } else {
        setBanner({ type: "error", msg: res?.message || "Failed to return book." });
      }
    } catch (e) {
      setBanner({ type: "error", msg: e.message || "Error returning book." });
    } finally {
      setBusyReturnId(null);
    }
  };

  // Derived
  const categories = useMemo(() => (allCats.length ? allCats : [""]), [allCats]);
  const borrowedOpen = borrowedBooks.filter((b) => !b.returned_at);
  const borrowedReturned = borrowedBooks.filter((b) => !!b.returned_at);
  const dueSoonCount = borrowedOpen.filter((b) => {
    if (!b.due_date) return false;
    const due = new Date(b.due_date).getTime();
    const soon = Date.now() + 3 * 24 * 60 * 60 * 1000;
    return due <= soon;
  }).length;

  // Analytics datasets (real-time from state)
  const pieData = useMemo(
    () => [
      { name: "Active", value: borrowedOpen.length },
      { name: "Returned", value: borrowedReturned.length },
    ],
    [borrowedOpen.length, borrowedReturned.length]
  );

  const categoryCount = useMemo(() => {
    const map = new Map();
    borrowedBooks.forEach((br) => {
      const cat = br.book?.category || "Uncategorized";
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [borrowedBooks]);

  const overTime = useMemo(() => {
    // Group by borrowed_at (day)
    const map = new Map();
    borrowedBooks.forEach((br) => {
      if (!br.borrowed_at) return;
      const d = new Date(br.borrowed_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries())
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .map(([date, count]) => ({ date, count }));
  }, [borrowedBooks]);

  // UI
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
        <div className="p-4 text-xl font-bold border-b">📚 User Dashboard</div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarButton active={activeSection === "dashboard"} onClick={() => setActiveSection("dashboard")} icon={<LayoutDashboard className="mr-2 h-5 w-5" />} label="Dashboard" />
          <SidebarButton active={activeSection === "borrow"} onClick={() => setActiveSection("borrow")} icon={<BookOpen className="mr-2 h-5 w-5" />} label="Borrow Books" />
          <SidebarButton active={activeSection === "myBorrows"} onClick={() => setActiveSection("myBorrows")} icon={<Book className="mr-2 h-5 w-5" />} label="My Borrowed" />
          <SidebarButton active={activeSection === "view"} onClick={() => setActiveSection("view")} icon={<Book className="mr-2 h-5 w-5" />} label="View Books" />
          <SidebarButton active={activeSection === "analytics"} onClick={() => setActiveSection("analytics")} icon={<BarChart3 className="mr-2 h-5 w-5" />} label="Analytics" />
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

      {/* Main */}
      <main className="flex-1">
        <div className="sticky top-0 z-10">
          <Navbar />
        </div>
        <div className="p-6">
          {activeSection === "dashboard" && (
            <DashboardSection banner={banner} setBanner={setBanner} borrowedBooks={borrowedBooks} loadingBorrowed={loadingBorrowed} dueSoonCount={dueSoonCount} />
          )}
          {activeSection === "borrow" && (
            <BorrowSection
              q={q}
              setQ={setQ}
              categories={categories}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              filterAvailable={filterAvailable}
              setFilterAvailable={setFilterAvailable}
              sortBy={sortBy}
              setSortBy={setSortBy}
              books={books}
              loading={loading}
              page={page}
              totalPages={totalPages}
              setPage={setPage}
              pageSize={pageSize}
              setPageSize={setPageSize}
              selectedBook={selectedBook}
              setSelectedBook={setSelectedBook}
              borrowBook={borrowBook}
              busyBorrowId={busyBorrowId}
              banner={banner}
              setBanner={setBanner}
              defaultDueDateISO={defaultDueDateISO}
            />
          )}
          {activeSection === "view" && (
            <ViewAllSection
              q={q}
              setQ={setQ}
              categories={categories}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              filterAvailable={filterAvailable}
              setFilterAvailable={setFilterAvailable}
              sortBy={sortBy}
              setSortBy={setSortBy}
              books={books}
              loading={loading}
              page={page}
              totalPages={totalPages}
              setPage={setPage}
              pageSize={pageSize}
              setPageSize={setPageSize}
            />
          )}
          {activeSection === "myBorrows" && (
            <MyBorrowsSection
              borrowedBooks={borrowedBooks}
              loadingBorrowed={loadingBorrowed}
              returnBook={returnBook}
              busyReturnId={busyReturnId}
              banner={banner}
              setBanner={setBanner}
            />
          )}
          {activeSection === "analytics" && (
            <AnalyticsSection
              borrowedOpen={borrowedOpen}
              borrowedReturned={borrowedReturned}
              pieData={pieData}
              categoryCount={categoryCount}
              overTime={overTime}
            />
          )}
        </div>
      </main>
    </div>
  );
}

/* ===================== Sections ===================== */
function DashboardSection({ banner, setBanner, borrowedBooks, loadingBorrowed, dueSoonCount }) {
  return (
    <div className="p-0">
      <SectionHeader title="📊 Dashboard" subtitle="Quick overview of your reading activity." />
      {banner && <Banner type={banner.type} message={banner.msg} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Books Borrowed" value={borrowedBooks.filter((b) => !b.returned_at).length} icon={<BookOpen className="h-5 w-5" />} badge="Active" tone="blue" />
        <StatCard label="Books Returned" value={borrowedBooks.filter((b) => !!b.returned_at).length} icon={<CheckCircle className="h-5 w-5" />} badge="Completed" tone="green" />
        <StatCard label="Books Due Soon" value={dueSoonCount} icon={<AlertTriangle className="h-5 w-5" />} badge="Within 3 days" tone="purple" />
      </div>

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
              <div key={br.id} className="p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium truncate">{br.book?.title || "Untitled"}</div>
                  <div className="text-sm text-gray-500 truncate">by {br.book?.author || "Unknown"}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-700">Borrowed: {br.borrowed_at ? new Date(br.borrowed_at).toLocaleDateString() : "-"}</div>
                  <div className="text-sm text-gray-500">Due: {br.due_date ? new Date(br.due_date).toLocaleDateString() : "-"}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500">You haven’t borrowed any books yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function BorrowSection({
  q,
  setQ,
  categories,
  filterCategory,
  setFilterCategory,
  filterAvailable,
  setFilterAvailable,
  sortBy,
  setSortBy,
  books,
  loading,
  page,
  totalPages,
  setPage,
  pageSize,
  setPageSize,
  selectedBook,
  setSelectedBook,
  borrowBook,
  busyBorrowId,
  banner,
  setBanner,
  defaultDueDateISO,
}) {
  return (
    <div className="p-0">
      <SectionHeader title="📚 Borrow Books" subtitle="Browse available titles and borrow instantly." />
      {banner && <Banner type={banner.type} message={banner.msg} />}

      <div className="bg-white rounded-xl shadow-md p-6">
        <Toolbar
          q={q}
          setQ={setQ}
          categories={categories}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          filterAvailable={filterAvailable}
          setFilterAvailable={setFilterAvailable}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {loading ? (
          <GridSkeleton />
        ) : books.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                actionLabel={(book.copies_available || 0) > 0 ? (busyBorrowId === book.id ? "Borrowing..." : "Borrow") : "Not Available"}
                actionDisabled={(book.copies_available || 0) === 0 || busyBorrowId === book.id}
                onAction={() => setSelectedBook(book)}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No books found" subtitle="Try a different search or clear your filters." />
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

      {selectedBook && (
        <BorrowModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onConfirm={() => borrowBook(selectedBook.id)}
          busy={busyBorrowId === selectedBook.id}
          defaultDueDateISO={defaultDueDateISO}
        />
      )}
    </div>
  );
}

function ViewAllSection({
  q,
  setQ,
  categories,
  filterCategory,
  setFilterCategory,
  filterAvailable,
  setFilterAvailable,
  sortBy,
  setSortBy,
  books,
  loading,
  page,
  totalPages,
  setPage,
  pageSize,
  setPageSize,
}) {
  return (
    <div className="p-0">
      <SectionHeader title="📚 All Books" subtitle="Browse the full catalog." />
      <div className="bg-white rounded-xl shadow-md p-6">
        <Toolbar
          q={q}
          setQ={setQ}
          categories={categories}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          filterAvailable={filterAvailable}
          setFilterAvailable={setFilterAvailable}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />

        {loading ? (
          <GridSkeleton />
        ) : books.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} hideAction />
            ))}
          </div>
        ) : (
          <EmptyState title="No books available" subtitle="The library is currently empty or filtered out." />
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
}

function MyBorrowsSection({ borrowedBooks, loadingBorrowed, returnBook, busyReturnId, banner, setBanner }) {
  return (
    <div className="p-0">
      <SectionHeader title="📖 My Borrowed Books" subtitle="See all your borrowed books, their details, and return them." />
      {banner && <Banner type={banner.type} message={banner.msg} />}

      {loadingBorrowed ? (
        <GridSkeleton />
      ) : borrowedBooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {borrowedBooks.map((borrow) => {
            const b = borrow.book || {};
            const isReturned = !!borrow.returned_at;
            return (
              <div key={borrow.id} className="bg-white shadow rounded-lg p-4 flex flex-col">
                <img
                  src={b.cover_url || "/default-book.jpg"}
                  onError={(e) => {
                    e.currentTarget.src = "/default-book.jpg";
                  }}
                  alt={b.title || "Book Cover"}
                  className="h-44 w-full object-cover rounded mb-3"
                />

                <div className="flex items-center gap-2 mb-2">
                  <Badge label={isReturned ? "Returned" : "Borrowed"} />
                  {!isReturned && borrow.due_date && <Badge label={`Due: ${new Date(borrow.due_date).toLocaleDateString()}`} />}
                  {isReturned && <Badge label={`Returned: ${new Date(borrow.returned_at).toLocaleDateString()}`} />}
                </div>

                <h3 className="text-lg font-semibold mb-1">{b.title || "Untitled"}</h3>
                <p className="text-gray-600 mb-1">by {b.author || "Unknown"}</p>

                <div className="grid grid-cols-2 gap-2 text-sm text-gray-700 mb-3">
                  <InfoRow label="ISBN" value={b.isbn || "—"} />
                  <InfoRow label="Category" value={b.category || "—"} />
                  <InfoRow label="Publisher" value={b.publisher || "—"} />
                  <InfoRow label="Year" value={b.published_year ?? "—"} />
                  <InfoRow label="Pages" value={b.pages ?? "—"} />
                  <InfoRow label="Language" value={b.language || "—"} />
                  <InfoRow label="Borrowed" value={borrow.borrowed_at ? new Date(borrow.borrowed_at).toLocaleDateString() : "—"} />
                  <InfoRow label="Status" value={isReturned ? "✅ Returned" : "⏳ Not Returned"} />
                </div>

                <p className="text-sm text-gray-500 line-clamp-3 mb-4">{b.description || "No description provided."}</p>

                {!isReturned && (
                  <button
                    onClick={() => returnBook(borrow.id)}
                    disabled={busyReturnId === borrow.id}
                    className={`mt-auto px-4 py-2 rounded-lg text-white ${busyReturnId === borrow.id ? "bg-green-400 cursor-wait" : "bg-green-600 hover:bg-green-700"}`}
                  >
                    {busyReturnId === borrow.id ? "Returning..." : "Return Book"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No borrowed books" subtitle="You haven’t borrowed any books yet." />
      )}
    </div>
  );
}

function AnalyticsSection({ borrowedOpen, borrowedReturned, pieData, categoryCount, overTime }) {
  return (
    <div className="p-0">
      <SectionHeader title="📈 Analytics" subtitle="Real-time insights from your borrowing behavior." />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Pie: Active vs Returned */}
        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold mb-2">Active vs Returned</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label />
                <RTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar: Category Counts */}
        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold mb-2">Borrows by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryCount}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} />
                <RTooltip />
                <Bar dataKey="value" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line: Borrows Over Time */}
        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold mb-2">Borrows Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <RTooltip />
                <Legend />
                <Line type="monotone" dataKey="count" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Currently Borrowed" value={borrowedOpen.length} icon={<Clock className="h-5 w-5" />} badge="Live" tone="purple" />
        <StatCard label="Returned" value={borrowedReturned.length} icon={<CheckCircle className="h-5 w-5" />} badge="All time" tone="green" />
        <StatCard label="Total Borrows" value={borrowedOpen.length + borrowedReturned.length} icon={<Book className="h-5 w-5" />} badge="Cumulative" tone="blue" />
      </div>
    </div>
  );
}

/* ===================== Reusable UI ===================== */
function Banner({ type = "success", message }) {
  const color = type === "error" ? "bg-red-50 text-red-700 border-red-200" : "bg-green-50 text-green-700 border-green-200";
  return <div className={`mb-4 border rounded-lg px-3 py-2 ${color}`}>{message}</div>;
}

function SidebarButton({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className={`flex items-center w-full p-2 rounded-lg hover:bg-blue-100 ${active ? "bg-blue-200 font-semibold" : ""}`}>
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
        onError={(e) => {
          e.currentTarget.src = "/default-book.jpg";
        }}
        alt={book.title}
        className="h-40 w-full object-cover rounded mb-3"
      />
      <h3 className="font-semibold text-lg mb-1 truncate">{book.title}</h3>
      <p className="text-gray-600 mb-1 truncate">by {book.author}</p>
      <p className="text-sm text-gray-500 mb-2 truncate">{book.category || "Uncategorized"}</p>
      <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-3">
        <Badge label={`ISBN: ${book.isbn || "—"}`} />
        <Badge label={`Available: ${book.copies_available ?? 0}/${book.copies_total ?? 0}`} />
        {book.published_year ? <Badge label={`Year: ${book.published_year}`} /> : null}
      </div>
      <p className="text-sm text-gray-500 line-clamp-2 mb-3">{book.description || "No description"}</p>

      {!hideAction && (
        <button
          className={`mt-auto w-full py-2 px-4 rounded-lg font-medium transition-colors ${actionDisabled ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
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
  return <span className="px-2 py-0.5 rounded-full bg-gray-100 border text-xs">{label}</span>;
}

function Pagination({ page, totalPages, onPrev, onNext, className = "", pageSize, onPageSize }) {
  return (
    <div className={`flex flex-col md:flex-row items-center justify-between gap-3 ${className}`}>
      <div className="flex items-center gap-2">
        <button onClick={onPrev} disabled={page === 1} className="px-3 py-2 bg-gray-200 rounded-lg disabled:opacity-50 inline-flex items-center gap-2">
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <span className="text-sm">
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>
        <button onClick={onNext} disabled={page === totalPages} className="px-3 py-2 bg-gray-200 rounded-lg disabled:opacity-50 inline-flex items-center gap-2">
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-500">Items per page</span>
        <select value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))} className="border rounded-lg px-2 py-1">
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

function BorrowModal({ book, onClose, onConfirm, busy, defaultDueDateISO }) {
  const displayDue = useMemo(() => new Date(defaultDueDateISO).toLocaleDateString(), [defaultDueDateISO]);
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold">{book.title}</h2>
        <p className="text-gray-700">Author: {book.author || "—"}</p>
        <p className="text-gray-700">Category: {book.category || "—"}</p>
        <p className="text-gray-700">Publisher: {book.publisher || "—"}</p>
        <p className="text-gray-600 mt-2">{book.description || "No description"}</p>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded">
          <p className="text-sm text-blue-800">
            Expected return date will be <strong>{displayDue}</strong>.
          </p>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} disabled={busy} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-60">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className={`px-4 py-2 text-white rounded-lg ${busy ? "bg-blue-400 cursor-wait" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {busy ? "Borrowing..." : "Confirm Borrow"}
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
        <div key={i} className="border rounded-lg p-4 bg-white animate-pulse space-y-3">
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

function Toolbar({ q, setQ, categories, filterCategory, setFilterCategory, filterAvailable, setFilterAvailable, sortBy, setSortBy }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
      <div className="relative w-full md:w-[40%]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search title, author, ISBN..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Search books"
        />
      </div>

      <div className="flex gap-3 w-full md:w-auto">
        <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
          <Filter className="h-4 w-4 text-gray-400" />
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="outline-none bg-transparent" aria-label="Filter by category">
            {(categories || [""]).map((c) => (
              <option key={c || "all"} value={c}>
                {c ? c : "All Categories"}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
          <Layers className="h-4 w-4 text-gray-400" />
          <select value={filterAvailable} onChange={(e) => setFilterAvailable(e.target.value)} className="outline-none bg-transparent" aria-label="Filter by availability">
            <option value="any">Any availability</option>
            <option value="available">Available only</option>
            <option value="unavailable">Not available</option>
          </select>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 border rounded-lg">
          <CalendarDays className="h-4 w-4 text-gray-400" />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="outline-none bg-transparent" aria-label="Sort books">
            <option value="title_asc">Title A→Z</option>
            <option value="title_desc">Title Z→A</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="available_desc">Most available</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-500">{label}:</span>
      <span className="text-gray-800">{String(value)}</span>
    </div>
  );
}
