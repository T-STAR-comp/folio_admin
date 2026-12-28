const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "folio.admin.token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api<T>(
  path: string,
  options: RequestInit & { formData?: FormData } = {},
): Promise<T> {
  const { formData, ...init } = options;
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!formData) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    body: formData ?? init.body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export type AdminBook = {
  id: string;
  title: string;
  author: string;
  cover: string;
  price: number;
  isFree: boolean;
  genre: string;
  narrative: string;
  description: string;
  status: string;
  featured: boolean;
  revenueMwk: number;
  salesCount: number;
};

export function formatMwk(amount: number): string {
  return `MK ${Math.round(amount).toLocaleString("en-MW")}`;
}

export type BookFormData = {
  title: string;
  author: string;
  price: string;
  isFree: boolean;
  genre: string;
  narrative: string;
  language: string;
  publisher: string;
  published: string;
  description: string;
  status: "draft" | "published";
  featured: boolean;
};

export async function adminLogin(email: string, password: string) {
  return api<{ token: string; user: { name: string; email: string } }>("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchAdminBooks() {
  return api<{ books: AdminBook[] }>("/api/admin/books");
}

export async function createBook(form: BookFormData, cover: File | null, document: File) {
  const fd = new FormData();
  Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
  if (cover) fd.append("cover", cover);
  fd.append("document", document);
  return api<{ book: AdminBook }>("/api/admin/books", { method: "POST", formData: fd });
}

export async function deleteBook(id: string) {
  return api<{ ok: boolean }>(`/api/admin/books/${id}`, { method: "DELETE" });
}

export async function setBookFree(id: string, isFree: boolean) {
  return api<{ book: Pick<AdminBook, "id" | "isFree"> }>(`/api/admin/books/${id}/free`, {
    method: "PATCH",
    body: JSON.stringify({ isFree }),
  });
}
