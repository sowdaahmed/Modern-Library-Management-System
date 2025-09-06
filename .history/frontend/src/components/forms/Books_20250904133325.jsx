import React, { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, X, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiRequest } from "../../lib/api.js";
import Navbar from "../../components/Navbar";

const emptyForm = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  publisher: "",
  published_year: "",
  pages: "",
  language: "",
  cover_url: "",
  description: "",
  copies_total: "1",
  copies_available: "",
};

export default function Books() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === "admin";

  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // helper: default due date (14 days from now) as ISO string
  const defaultDueDateISO = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString();
  }, []);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await apiRequest(
        `/books${q ? `?q=${encodeURIComponent(q)}` : ""}`,
        token ? { token } : {}
      );
      // ✅ normalize id so Borrow always has a valid bookId
      const normalized = (res.books || []).map((b) => ({
        ...b,
        id: b.id ?? b._id ?? b.book_id,
      }));
      setBooks(normalized);
    } catch (e) {
      setErr(e.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      title: b.title || "",
      author: b.author || "",
      isbn: b.isbn || "",
      category: b.category || "",
      publisher: b.publisher || "",
      published_year: b.published_year ? String(b.published_year) : "",
      pages: b.pages ? String(b.pages) : "",
      language: b.language || "",
      cover_url: b.cover_url || "",
      description: b.description || "",
      copies_total: String(b.copies_total ?? 1),
      copies_available: String(b.copies_available ?? ""),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");

    const payload = {
      ...form,
      copies_total: form.copies_total ? parseInt(form.copies_total, 10) : 1,
      copies_available:
        form.copies_available !== ""
          ? parseInt(form.copies_available, 10)
          : undefined,
      published_year:
        form.published_year !== ""
          ? parseInt(form.published_year, 10)
          : undefined,
      pages: form.pages !== "" ? parseInt(form.pages, 10) : undefined,
    };

    try {
      if (editing) {
        const res = await apiRequest(`/books/${editing.id}`, {
          method: "PATCH",
          token,
          body: payload,
        });
        // Keep id normalized on update too
        const updated = { ...res.book, id: res.book?.id ?? res.book?._id ?? res.book?.book_id };
        setBooks((prev) => prev.map((b) => (b.id === editing.id ? updated : b)));
      } else {
        const res = await apiRequest("/books", {
          method: "POST",
          token,
          body: payload,
        });
        const created = { ...res.book, id: res.book?.id ?? res.book?._id ?? res.book?.book_id };
        setBooks((prev) => [created, ...prev]);
      }
      closeModal();
    } catch (e2) {
      setErr(e2.message || "Failed to save");
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete "${b.title}" by ${b.author}?`)) return;
    try {
      await apiRequest(`/books/${b.id}`, { method: "DELETE", token });
      setBooks((prev) => prev.filter((x) => x.id !== b.id));
    } catch (e) {
      alert(e.message || "Failed to delete");
    }
  };

  const borrowBook = async (bookId) => {
    setErr("");
    setSuccess("");

    // Guard: ensure we have a valid id (prevents accidental POST /api/books)
    if (bookId === undefined || bookId === null) {
      console.error("borrowBook called with invalid bookId:", bookId);
      setErr("Cannot borrow: missing book id.");
      return;
    }

    try {
      // Send due_date so backend stores it explicitly (backend also defaults to +14d)
      const res = await apiRequest(`/books/${bookId}/borrow`, {
        method: "POST",
        token,
        body: { due_date: defaultDueDateISO },
      });

      // ✅ backend returns { borrow: {..., book: {...}} }
      const br = res.borrow;
      const title = br?.book?.title || "Book";
      setSuccess(`You borrowed "${title}" successfully!`);

      // Locally reflect availability (backend already decremented; we mirror it)
      setBooks((prev) =>
        prev.map((b) =>
          b.id === bookId
            ? {
                ...b,
                copies_available:
                  typeof b.copies_available === "number"
                    ? Math.max(0, b.copies_available - 1)
                    : b.copies_available,
              }
            : b
        )
      );
    } catch (e) {
      setErr(e.message || "Failed to borrow book");
    }
  };

  const filtered = useMemo(() => books, [books]);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <main className="flex-1">
        <div className="sticky top-0 z-10">
          <Navbar />
        </div>
        <div className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h2 className="text-2xl font-bold text-gray-800">📚 Books</h2>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  className="pl-9 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  placeholder="Search title, author, ISBN..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && load()}
                />
              </div>
              <button
                onClick={load}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Search
              </button>
              {isAdmin && (
                <button
                  onClick={openAdd}
                  className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 inline-flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" /> Add Book
                </button>
              )}
            </div>
          </div>

          {err && (
            <div className="p-3 bg-red-100 text-red-700 rounded-lg">{err}</div>
          )}
          {success && (
            <div className="p-3 bg-green-100 text-green-700 rounded-lg">
              {success}
            </div>
          )}

          {loading ? (
            <div className="p-6 text-gray-600">Loading books...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((b) => (
                <div
                  key={b.id}
                  className="bg-white shadow-md rounded-2xl overflow-hidden hover:shadow-lg transition"
                >
                  <img
                    src={b.cover_url || "/default-book.jpg"}
                    alt={b.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-800 truncate">
                      {b.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">by {b.author}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {b.category && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700">
                          {b.category}
                        </span>
                      )}
                      <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700">
                        ISBN: {b.isbn}
                      </span>
                      <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
                        {b.copies_available}/{b.copies_total} available
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                      {b.description || "No description available"}
                    </p>
                    <div className="flex items-center justify-between">
                      {!isAdmin ? (
                        <button
                          onClick={() => borrowBook(b.id)}
                          className="text-sm px-3 py-1 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition"
                          disabled={!(typeof b.copies_available === "number") || b.copies_available <= 0}
                          title={
                            b.copies_available > 0
                              ? "Borrow this book"
                              : "No copies available"
                          }
                        >
                          {b.copies_available > 0 ? "Borrow" : "Unavailable"}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(b)}
                            className="p-2 rounded-lg border hover:bg-gray-50"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => remove(b)}
                            className="p-2 rounded-lg border hover:bg-red-50 text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && !loading && (
                <div className="col-span-full p-6 text-center text-gray-500 bg-white rounded-xl shadow">
                  No books found.
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-y-auto"
            style={{ maxHeight: "90vh" }}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold">
                {editing ? "Edit Book" : "Add New Book"}
              </h3>
              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-gray-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={submit}
              className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <Input
                label="Title"
                name="title"
                value={form.title}
                onChange={onChange}
                required
              />
              <Input
                label="Author"
                name="author"
                value={form.author}
                onChange={onChange}
                required
              />
              <Input
                label="ISBN"
                name="isbn"
                value={form.isbn}
                onChange={onChange}
                required
              />
              <Input
                label="Category"
                name="category"
                value={form.category}
                onChange={onChange}
              />
              <Input
                label="Publisher"
                name="publisher"
                value={form.publisher}
                onChange={onChange}
              />
              <Input
                label="Published Year"
                name="published_year"
                value={form.published_year}
                onChange={onChange}
                inputMode="numeric"
              />
              <Input
                label="Pages"
                name="pages"
                value={form.pages}
                onChange={onChange}
                inputMode="numeric"
              />
              <Input
                label="Language"
                name="language"
                value={form.language}
                onChange={onChange}
              />
              <Input
                label="Cover URL"
                name="cover_url"
                value={form.cover_url}
                onChange={onChange}
              />
              <Input
                label="Copies Total"
                name="copies_total"
                value={form.copies_total}
                onChange={onChange}
                inputMode="numeric"
              />
              <Input
                label="Copies Available"
                name="copies_available"
                value={form.copies_available}
                onChange={onChange}
                inputMode="numeric"
              />
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={onChange}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Short description..."
                />
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  {editing ? "Save Changes" : "Add Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        {...props}
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
    </div>
  );
}
