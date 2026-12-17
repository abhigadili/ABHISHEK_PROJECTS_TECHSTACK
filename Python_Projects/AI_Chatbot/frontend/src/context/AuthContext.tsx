import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { authService } from "../services/authService";
import type { LoginPayload, RegisterPayload, TokenResponse, User } from "../types/auth";
import { AUTH_EXPIRED_EVENT, STORAGE_KEYS } from "../utils/constants";

export interface AuthContextValue {
  user: User | null;
  /** true while the stored token is being validated on first load */
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => !!localStorage.getItem(STORAGE_KEYS.token));

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.token);
    setUser(null);
  }, []);

  const startSession = useCallback((res: TokenResponse) => {
    localStorage.setItem(STORAGE_KEYS.token, res.access_token);
    setUser(res.user);
  }, []);

  // Validate a previously stored token once at startup.
  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEYS.token)) return;
    authService
      .me()
      .then(setUser)
      .catch(clearSession)
      .finally(() => setLoading(false));
  }, [clearSession]);

  // The axios/fetch layers fire this when the backend answers 401 (expired token).
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, clearSession);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, clearSession);
  }, [clearSession]);

  const login = useCallback(async (p: LoginPayload) => startSession(await authService.login(p)), [startSession]);
  const register = useCallback(async (p: RegisterPayload) => startSession(await authService.register(p)), [startSession]);
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* token may already be invalid; logging out locally is what matters */
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
