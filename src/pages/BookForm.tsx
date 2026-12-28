import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookFormData, createBook } from "../api";

const GENRES = ["Fiction", "Non-fiction", "Mystery", "Romance", "Sci-Fi", "Biography", "General"];
const NARRATIVES = ["Fiction", "Non-fiction", "Memoir", "Essay"];

const initial: BookFormData = {
  title: "",
  author: "",
  price: "5000",
  isFree: false,
  genre: "General",
  narrative: "Fiction",
  language: "English",
  publisher: "—",
  published: new Date().getFullYear().toString(),
  description: "",
  status: "published",
  featured: false,
};

export default function BookForm() {
  const nav = useNavigate();
  const [form, setForm] = useState<BookFormData>(initial);
  const [cover, setCover] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = <K extends keyof BookFormData>(key: K, value: BookFormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!document) {
      setError("A PDF or Word document is required.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createBook(form, cover, document);
      nav("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Upload book</h1>
          <p className="sub">Document content is converted to chapters and reader pages on the server.</p>
        </div>
        <Link to="/" className="btn btn-ghost">
          Cancel
        </Link>
      </div>

      <form className="card" onSubmit={submit}>
        {error && <div className="error">{error}</div>}

        <div className="grid-2">
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="author">Author</label>
            <input id="author" value={form.author} onChange={(e) => set("author", e.target.value)} required />
          </div>
        </div>

        <div className="field">
          <label>
            <input type="checkbox" checked={form.isFree} onChange={(e) => set("isFree", e.target.checked)} />{" "}
            Make available for free
          </label>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="price">Price (MWK)</label>
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="genre">Genre</label>
            <select id="genre" value={form.genre} onChange={(e) => set("genre", e.target.value)}>
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="narrative">Type / narrative</label>
            <select id="narrative" value={form.narrative} onChange={(e) => set("narrative", e.target.value)}>
              {NARRATIVES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={form.status}
              onChange={(e) => set("status", e.target.value as "draft" | "published")}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="language">Language</label>
            <input id="language" value={form.language} onChange={(e) => set("language", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="publisher">Publisher</label>
            <input id="publisher" value={form.publisher} onChange={(e) => set("publisher", e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="published">Published</label>
          <input id="published" value={form.published} onChange={(e) => set("published", e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label>
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />{" "}
            Feature on store home
          </label>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Cover image</label>
            <div className="file-drop">
              JPG, PNG, or WebP
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setCover(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>
          <div className="field">
            <label>Book document *</label>
            <div className="file-drop">
              PDF or Word (.docx)
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf"
                required
                onChange={(e) => setDocument(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>
        </div>

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Uploading & parsing…" : "Upload book"}
        </button>
      </form>
    </div>
  );
}
