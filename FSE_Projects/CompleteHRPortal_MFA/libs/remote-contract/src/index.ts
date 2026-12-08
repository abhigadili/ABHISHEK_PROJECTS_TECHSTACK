/**
 * Framework-agnostic contract between the React shell (host) and every micro-frontend (React or Angular).
 * A remote exposes `mount(el, ctx)`; the host never imports remote code directly (only through Module Federation).
 */
export type Locale = 'en' | 'te' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  employeeId: string | null;
  fullName?: string;
  roles: string[];
  permissions: string[];
  mustChangePassword?: boolean;
}

export interface HostLocation {
  pathname: string;
  search: string;
  hash: string;
}

export interface HostSession {
  user(): SessionUser | null;
  accessToken(): string | null;
  /** Single-flight token refresh owned by the host. Resolves to the new access token or null when the session is gone. */
  refresh(): Promise<string | null>;
  logout(): Promise<void>;
  hasRole(...roles: string[]): boolean;
  hasPermission(...perms: string[]): boolean;
  onChange(cb: (user: SessionUser | null) => void): () => void;
}

export interface HostContext {
  remoteName: string;
  /** URL prefix the host mounted this remote on, e.g. "/ess". */
  basePath: string;
  apiBaseUrl: string;
  session: HostSession;
  location(): HostLocation;
  navigate(to: string, opts?: { replace?: boolean }): void;
  onLocationChange(cb: (l: HostLocation) => void): () => void;
  theme(): ThemeMode;
  onThemeChange(cb: (t: ThemeMode) => void): () => void;
  locale(): Locale;
  setLocale(l: Locale): void;
  onLocaleChange(cb: (l: Locale) => void): () => void;
  toast(kind: ToastKind, message: string): void;
  bus: { emit(event: string, payload?: unknown): void; on(event: string, cb: (payload: unknown) => void): () => void };
}

export type Unmount = () => void;
export type MountFn = (el: HTMLElement, ctx: HostContext) => Promise<Unmount> | Unmount;
export interface RemoteModule {
  mount: MountFn;
}

/** Normalised HTTP error raised by every client (React and Angular). */
export interface ApiErrorBody {
  status: number;
  code?: string;
  message: string;
  fieldErrors?: Record<string, string>;
  correlationId?: string;
}
