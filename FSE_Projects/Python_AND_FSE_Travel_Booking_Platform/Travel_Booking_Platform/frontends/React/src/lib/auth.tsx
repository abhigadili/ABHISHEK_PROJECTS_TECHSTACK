import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { get, post, setSessionLostHandler, tokens } from './api'

export interface User { id: number; email: string; full_name: string; phone?: string | null; roles: string[]; permissions: string[]; profile_picture_url?: string | null; is_email_verified: boolean }
interface AuthCtx {
  user: User | null; loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (d: { email: string; password: string; full_name: string; phone?: string }) => Promise<void>
  logout: () => Promise<void>; reload: () => Promise<void>
  can: (...perms: string[]) => boolean
  isStaff: boolean
}
const Ctx = createContext<AuthCtx>(null as never)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(!!tokens.access)
  const qc = useQueryClient()

  const reload = useCallback(async () => {
    if (!tokens.access && !tokens.refresh) { setUser(null); setLoading(false); return }
    try { setUser(await get<User>('/auth/me')) } catch { tokens.clear(); setUser(null) } finally { setLoading(false) }
  }, [])

  useEffect(() => { setSessionLostHandler(() => { setUser(null); qc.clear() }); void reload() }, [reload, qc])

  const login = useCallback(async (email: string, password: string) => {
    const d = await post('/auth/login', { email, password })
    tokens.set(d.access_token, d.refresh_token)
    qc.clear(); await reload()
  }, [reload, qc])
  const register = useCallback(async (body: { email: string; password: string; full_name: string; phone?: string }) => {
    await post('/auth/register', body)
    await login(body.email, body.password)
  }, [login])
  const logout = useCallback(async () => {
    try { if (tokens.refresh) await post('/auth/logout', { refresh_token: tokens.refresh }) } catch { /* already invalid */ }
    tokens.clear(); setUser(null); qc.clear()
  }, [qc])

  const value = useMemo<AuthCtx>(() => ({
    user, loading, login, register, logout, reload,
    can: (...p) => !!user && p.some((x) => user.permissions.includes(x)),
    isStaff: !!user && user.roles.some((r) => r !== 'CUSTOMER'),
  }), [user, loading, login, register, logout, reload])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
