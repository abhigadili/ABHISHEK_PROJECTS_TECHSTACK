import type { ApiErrorBody, HostSession, SessionUser } from '@hrp/remote-contract';

/**
 * Host-owned authentication session (JWT access token in memory, refresh token in sessionStorage).
 * Only the shell instantiates this; remotes receive the read-only `HostSession` facade through `HostContext`.
 */
const RT_KEY = 'hrp.rt';
const USER_KEY = 'hrp.user';

export class ApiError extends Error implements ApiErrorBody {
  status: number;
  code?: string;
  fieldErrors?: Record<string, string>;
  correlationId?: string;
  constructor(b: ApiErrorBody) {
    super(b.message);
    this.status = b.status;
    this.code = b.code;
    this.fieldErrors = b.fieldErrors;
    this.correlationId = b.correlationId;
  }
}

export async function parseError(res: Response): Promise<ApiError> {
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* not json */
  }
  return new ApiError({
    status: res.status,
    code: body?.code,
    message: body?.message || res.statusText || 'Request failed',
    fieldErrors: body?.fieldErrors,
    correlationId: body?.correlationId,
  });
}

export interface TwoFactorChallenge {
  twoFactorRequired: true;
  challengeId: string;
  demoCode?: string;
  message?: string;
}

export interface SessionStore extends HostSession {
  login(username: string, password: string): Promise<SessionUser | TwoFactorChallenge>;
  verifyTwoFactor(challengeId: string, code: string): Promise<SessionUser>;
  /** Re-hydrate from the stored refresh token (page reload). */
  restore(): Promise<SessionUser | null>;
  setUser(u: SessionUser | null): void;
  enrich(): Promise<void>;
}

export function createSessionStore(apiBaseUrl: string): SessionStore {
  let access: string | null = null;
  let user: SessionUser | null = null;
  const listeners = new Set<(u: SessionUser | null) => void>();
  let inflight: Promise<string | null> | null = null;

  const emit = () => listeners.forEach((l) => l(user));
  const store = (k: string, v: string | null) => {
    try {
      v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v);
    } catch {
      /* storage unavailable */
    }
  };
  const read = (k: string) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const nameOf = (u: any): SessionUser => ({
    id: u.id,
    username: u.username,
    email: u.email,
    employeeId: u.employeeId ?? null,
    roles: u.roles ?? [],
    permissions: u.permissions ?? [],
    mustChangePassword: u.mustChangePassword,
    fullName: u.fullName ?? user?.fullName,
  });

  const clear = () => {
    access = null;
    user = null;
    store(RT_KEY, null);
    store(USER_KEY, null);
    emit();
  };

  const applyTokens = (t: any) => {
    access = t.accessToken;
    if (t.refreshToken) store(RT_KEY, t.refreshToken);
    if (t.user) {
      user = nameOf(t.user);
      store(USER_KEY, JSON.stringify(user));
    }
  };

  const s: SessionStore = {
    user: () => user,
    accessToken: () => access,
    hasRole: (...r) => !!user && (user.roles.includes('SUPER_ADMIN') || r.some((x) => user!.roles.includes(x))),
    hasPermission: (...p) =>
      !!user && (user.roles.includes('SUPER_ADMIN') || p.some((x) => user!.permissions.includes(x))),
    onChange: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    setUser: (u) => {
      user = u;
      store(USER_KEY, u ? JSON.stringify(u) : null);
      emit();
    },
    async login(username, password) {
      const res = await fetch(`${apiBaseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw await parseError(res);
      const t = await res.json();
      if (t.twoFactorRequired) return t as TwoFactorChallenge;
      applyTokens(t);
      await s.enrich();
      emit();
      return user!;
    },
    async verifyTwoFactor(challengeId, code) {
      const res = await fetch(`${apiBaseUrl}/api/v1/auth/login/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, code }),
      });
      if (!res.ok) throw await parseError(res);
      applyTokens(await res.json());
      await s.enrich();
      emit();
      return user!;
    },
    async restore() {
      const rt = read(RT_KEY);
      if (!rt) return null;
      const tok = await s.refresh();
      if (!tok) return null;
      try {
        user = JSON.parse(read(USER_KEY) || 'null') ?? user;
      } catch {
        /* ignore */
      }
      await s.enrich();
      emit();
      return user;
    },
    refresh() {
      // concurrent callers share ONE refresh request; failure ends the session exactly once
      if (inflight) return inflight;
      const rt = read(RT_KEY);
      if (!rt) return Promise.resolve(null);
      inflight = (async () => {
        try {
          const res = await fetch(`${apiBaseUrl}/api/v1/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: rt }),
          });
          if (!res.ok) {
            clear();
            return null;
          }
          applyTokens(await res.json());
          return access;
        } catch {
          return access; // network problem: keep the session, caller will see its own error
        } finally {
          inflight = null;
        }
      })();
      return inflight;
    },
    async logout() {
      const rt = read(RT_KEY);
      try {
        if (rt && access)
          await fetch(`${apiBaseUrl}/api/v1/auth/logout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${access}` },
            body: JSON.stringify({ refreshToken: rt }),
          });
      } catch {
        /* best effort */
      }
      clear();
    },
    enrich: async () => undefined,
  };

  // fills fullName (and the fresh role set) from /auth/me + /employees/me
  s.enrich = async () => {
    if (!access || !user) return;
    try {
      const h = { Authorization: `Bearer ${access}` };
      const me = await fetch(`${apiBaseUrl}/api/v1/auth/me`, { headers: h });
      if (me.ok) user = { ...nameOf(await me.json()), fullName: user.fullName };
      if (user.employeeId) {
        const e = await fetch(`${apiBaseUrl}/api/v1/employees/me`, { headers: h });
        if (e.ok) user = { ...user, fullName: (await e.json()).fullName };
      }
      store(USER_KEY, JSON.stringify(user));
    } catch {
      /* optional */
    }
  };
  return s;
}

/** Fetch wrapper bound to a HostSession: bearer token, one transparent refresh+retry on 401, normalised errors. */
export function createHttp(apiBaseUrl: string, session: HostSession) {
  async function request<T>(
    method: string,
    path: string,
    opts: { body?: unknown; query?: Record<string, any>; form?: FormData; raw?: boolean } = {}
  ): Promise<T> {
    const qs = opts.query
      ? '?' +
        Object.entries(opts.query)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
          .join('&')
      : '';
    const send = (token: string | null) =>
      fetch(`${apiBaseUrl}${path}${qs === '?' ? '' : qs}`, {
        method,
        headers: {
          ...(opts.form ? {} : opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
      });
    let res = await send(session.accessToken());
    if (res.status === 401 && !path.startsWith('/api/v1/auth/')) {
      const t = await session.refresh();
      if (t) res = await send(t);
    }
    if (!res.ok) throw await parseError(res);
    if (opts.raw) return res as unknown as T;
    if (res.status === 204) return undefined as T;
    const ct = res.headers.get('content-type') || '';
    return (ct.includes('json') ? res.json() : res.text()) as Promise<T>;
  }
  return {
    request,
    get: <T>(path: string, query?: Record<string, any>) => request<T>('GET', path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body }),
    put: <T>(path: string, body?: unknown) => request<T>('PUT', path, { body }),
    patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, { body }),
    del: <T>(path: string) => request<T>('DELETE', path),
    upload: <T>(path: string, form: FormData) => request<T>('POST', path, { form }),
    /** Authenticated download -> Blob (documents, payslips, attachments). */
    async blob(path: string): Promise<Blob> {
      const res = await request<Response>('GET', path, { raw: true });
      return res.blob();
    },
  };
}
export type Http = ReturnType<typeof createHttp>;
