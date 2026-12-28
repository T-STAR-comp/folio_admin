import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminBook, deleteBook, fetchAdminBooks, formatMwk, setBookFree, setToken } from "../api";

export default function Dashboard() {
  const [books, setBooks] = useState<AdminBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { books: data } = await fetchAdminBooks();
      setBooks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this book permanently?")) return;
    await deleteBook(id);
    load();
  };

  const toggleFree = async (book: AdminBook) => {
    try {
      const { book: updated } = await setBookFree(book.id, !book.isFree);
      setBooks((current) =>
        current.map((item) => (item.id === book.id ? { ...item, isFree: updated.isFree } : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update book access");
    }
  };

  const logout = () => {
    setToken(null);
    window.location.href = "/login";
  };

  const totalRevenue = books.reduce((sum, b) => sum + (b.revenueMwk ?? 0), 0);

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Books</h1>
          <p className="sub">Upload PDFs or Word docs — content is parsed into reader pages.</p>
          {books.length > 0 && (
            <p className="revenue-total">
              Total revenue · <strong>{formatMwk(totalRevenue)}</strong>
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link to="/books/new" className="btn">
            Upload book
          </Link>
          <button className="btn btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        {loading ? (
          <p style={{ color: "var(--muted)" }}>Loading…</p>
        ) : books.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>No books yet. Upload your first title.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Cover</th>
                <th>Title</th>
                <th>Author</th>
                <th>Access</th>
                <th>Revenue</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td>
                    {b.cover ? (
                      <img src={b.cover} alt="" className="cover-preview" />
                    ) : (
                      <div className="cover-preview" />
                    )}
                  </td>
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.isFree ? "Free" : formatMwk(b.price)}</td>
                  <td>
                    <span className="revenue-cell">{formatMwk(b.revenueMwk ?? 0)}</span>
                    {(b.salesCount ?? 0) > 0 && (
                      <span className="sales-count">{b.salesCount} sale{b.salesCount === 1 ? "" : "s"}</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${b.status === "published" ? "badge-published" : ""}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-ghost" onClick={() => toggleFree(b)} aria-pressed={b.isFree}>
                        {b.isFree ? "Set paid" : "Set free"}
                      </button>
                      <button className="btn btn-ghost" onClick={() => remove(b.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
