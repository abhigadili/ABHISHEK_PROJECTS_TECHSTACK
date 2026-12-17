export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code: string;
  fields: { field: string; message: string }[];
  constructor(status: number, body: { detail?: string; code?: string; errors?: { field: string; message: string }[] } | null) {
    super(body?.detail ?? "Something went wrong. Please try again.");
    this.status = status;
    this.code = body?.code ?? "error";
    this.fields = body?.errors ?? [];
  }
}

const KEY = "tb_tokens";
type Tokens = { access: string; refresh: string };
export const tokenStore = {
  get(): Tokens | null {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "null");
    } catch {
      return null;
    }
  },
  set(t: Tokens | null) {
    if (typeof window === "undefined") return;
    if (t) localStorage.setItem(KEY, JSON.stringify(t));
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event("tb-auth"));
  },
};

let refreshing: Promise<boolean> | null = null;
async function refresh(): Promise<boolean> {
  const t = tokenStore.get();
  if (!t) return false;
  refreshing ??= fetch(`${API_BASE}/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: t.refresh }) })
    .then(async (r) => {
      if (!r.ok) {
        tokenStore.set(null);
        return false;
      }
      const d = await r.json();
      tokenStore.set({ access: d.access_token, refresh: d.refresh_token });
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

type Opts = { method?: string; body?: unknown; form?: FormData; query?: Record<string, unknown>; auth?: boolean };

export function qs(query?: Record<string, unknown>): string {
  if (!query) return "";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) v.forEach((x) => p.append(k, String(x)));
    else p.append(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

async function raw(path: string, o: Opts, retry = true): Promise<Response> {
  const headers: Record<string, string> = {};
  const t = tokenStore.get();
  if (t && o.auth !== false) headers.Authorization = `Bearer ${t.access}`;
  if (o.body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}${qs(o.query)}`, { method: o.method ?? (o.body || o.form ? "POST" : "GET"), headers, body: o.form ?? (o.body !== undefined ? JSON.stringify(o.body) : undefined) });
  } catch {
    throw new ApiError(0, { detail: "Cannot reach the server. Check your connection and try again.", code: "network" });
  }
  if (res.status === 401 && retry && t && (await refresh())) return raw(path, o, false);
  return res;
}

export async function api<T = unknown>(path: string, o: Opts = {}): Promise<T> {
  const res = await raw(path, o);
  if (!res.ok) {
    let body = null;
    try {
      body = await res.json();
    } catch {}
    throw new ApiError(res.status, body);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function download(path: string, filename: string, query?: Record<string, unknown>) {
  const res = await raw(path, { query });
  if (!res.ok) {
    let body = null;
    try {
      body = await res.json();
    } catch {}
    throw new ApiError(res.status, body);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Server-component fetch for public read-only data (never sends credentials). */
export async function apiServer<T>(path: string, query?: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}${qs(query)}`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Idempotency keys let a retried request return the original result instead of creating a duplicate. */
export function newKey(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}
