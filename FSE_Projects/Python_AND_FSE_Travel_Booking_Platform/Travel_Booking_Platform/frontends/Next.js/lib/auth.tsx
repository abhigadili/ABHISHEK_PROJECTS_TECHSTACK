"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "@/lib/api";
import type { User } from "@/lib/types";

type Ctx = { user: User | null; ready: boolean; login: (email: string, password: string) => Promise<User>; register: (b: { email: string; password: string; full_name: string; phone?: string }) => Promise<void>; logout: () => Promise<void>; reload: () => Promise<void>; isStaff: boolean };
const AuthCtx = createContext<Ctx | null>(null);
const STAFF = ["SUPER_ADMIN", "ADMIN", "SUPPORT_AGENT", "TRAVEL_OPERATOR", "HOTEL_MANAGER"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      setUser(await api<User>("/auth/me"));
    } catch {
      setUser(null);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
    const h = () => reload();
    window.addEventListener("tb-auth", h);
    return () => window.removeEventListener("tb-auth", h);
  }, [reload]);

  const value = useMemo<Ctx>(
    () => ({
      user,
      ready,
      isStaff: !!user?.roles.some((r) => STAFF.includes(r)),
      reload,
      async login(email, password) {
        const d = await api<{ access_token: string; refresh_token: string; user: User }>("/auth/login", { body: { email, password }, auth: false });
        tokenStore.set({ access: d.access_token, refresh: d.refresh_token });
        setUser(d.user);
        return d.user;
      },
      async register(b) {
        await api("/auth/register", { body: b, auth: false });
      },
      async logout() {
        const t = tokenStore.get();
        try {
          if (t) await api("/auth/logout", { body: { refresh_token: t.refresh } });
        } catch {}
        tokenStore.set(null);
        setUser(null);
      },
    }),
    [user, ready, reload],
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
}
