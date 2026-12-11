/**
 * Framework-agnostic contract between the React shell (host) and every micro-frontend (React or Angular via Module Federation,
 * Next.js via an iframe + postMessage bridge). A federated remote exposes `mount(el, ctx)`; the host never imports remote code directly.
 */
import type { Locale } from '@ecom/i18n';
import type { ThemePrefs } from '@ecom/design-tokens';
import type { TransportRequest } from '@ecom/api-contract';

export type { Locale };
export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export interface SessionUser { id: string; userName: string; email: string; firstName?: string; lastName?: string; roles: string[]; emailConfirmed?: boolean }

export interface HostSession {
  user(): SessionUser | null;
  accessToken(): string | null;
  refresh(): Promise<string | null>;
  logout(): Promise<void>;
  hasRole(...roles: string[]): boolean;
  isStaff(): boolean;
  onChange(cb: (user: SessionUser | null) => void): () => void;
}
export interface HostLocation { pathname: string; search: string; hash: string }

export interface HostContext {
  remoteName: string;
  /** URL prefix the host mounted this remote on, e.g. "/admin". */
  basePath: string;
  session: HostSession;
  /** Host-owned HTTP transport (adds the bearer token, single-flight refresh, error normalisation, logging). */
  http<T = unknown>(req: TransportRequest): Promise<T>;
  /** Like http() but never throws: returns status, headers, timing and the raw body (used by the admin API Explorer). */
  rawHttp(req: TransportRequest): Promise<{ status: number; statusText: string; headers: Record<string, string>; body: unknown; ms: number; correlationId: string }>;
  location(): HostLocation;
  navigate(to: string, opts?: { replace?: boolean }): void;
  onLocationChange(cb: (l: HostLocation) => void): () => void;
  theme(): ThemePrefs;
  setTheme(p: Partial<ThemePrefs>): void;
  onThemeChange(cb: (t: ThemePrefs) => void): () => void;
  locale(): Locale;
  setLocale(l: Locale): void;
  onLocaleChange(cb: (l: Locale) => void): () => void;
  toast(kind: ToastKind, message: string): void;
  /** Cart badge / wishlist count refresh etc. */
  bus: { emit(event: string, payload?: unknown): void; on(event: string, cb: (payload: unknown) => void): () => void };
}
export type Unmount = () => void;
export type MountFn = (el: HTMLElement, ctx: HostContext) => Promise<Unmount> | Unmount;
export interface RemoteModule { mount: MountFn }

/** Messages exchanged with iframe-hosted (Next.js) micro-frontends. All carry `ecom: 1` so unrelated messages are ignored. */
export type BridgeToRemote =
  | { ecom: 1; type: 'init'; token: string | null; user: SessionUser | null; theme: ThemePrefs; locale: Locale; route: string; basePath: string }
  | { ecom: 1; type: 'token'; token: string | null; user: SessionUser | null }
  | { ecom: 1; type: 'theme'; theme: ThemePrefs }
  | { ecom: 1; type: 'locale'; locale: Locale }
  | { ecom: 1; type: 'route'; route: string }
  | { ecom: 1; type: 'refreshed'; id: number; token: string | null };
export type BridgeToHost =
  | { ecom: 1; type: 'ready' }
  | { ecom: 1; type: 'route'; route: string; title?: string }
  | { ecom: 1; type: 'height'; height: number }
  | { ecom: 1; type: 'navigate'; to: string }
  | { ecom: 1; type: 'refresh'; id: number }
  | { ecom: 1; type: 'logout' }
  | { ecom: 1; type: 'toast'; kind: ToastKind; message: string }
  | { ecom: 1; type: 'bus'; event: string; payload?: unknown }
  | { ecom: 1; type: 'set-theme'; theme: Partial<ThemePrefs> }
  | { ecom: 1; type: 'set-locale'; locale: Locale };
