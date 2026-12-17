import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000/api/v1'
export const MEDIA_BASE = API_BASE.replace(/\/api\/v1\/?$/, '')

const ACCESS = 'wf_access'
const REFRESH = 'wf_refresh'

let accessToken: string | null = localStorage.getItem(ACCESS)

export const tokens = {
  get access() { return accessToken },
  get refresh() { return localStorage.getItem(REFRESH) },
  set(access: string, refresh: string) { accessToken = access; localStorage.setItem(ACCESS, access); localStorage.setItem(REFRESH, refresh) },
  clear() { accessToken = null; localStorage.removeItem(ACCESS); localStorage.removeItem(REFRESH) },
}

export const api = axios.create({ baseURL: API_BASE, timeout: 30000 })

api.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`
  return cfg
})

let refreshing: Promise<string | null> | null = null
let onSessionLost: (() => void) | null = null
export const setSessionLostHandler = (fn: () => void) => { onSessionLost = fn }

async function refreshTokens(): Promise<string | null> {
  const refresh = tokens.refresh
  if (!refresh) return null
  try {
    const { data } = await axios.post(`${API_BASE}/auth/refresh`, { refresh_token: refresh })
    tokens.set(data.access_token, data.refresh_token)
    return data.access_token as string
  } catch {
    tokens.clear()
    return null
  }
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
    const isAuthCall = original?.url?.includes('/auth/login') || original?.url?.includes('/auth/register') || original?.url?.includes('/auth/refresh')
    if (error.response?.status === 401 && original && !original._retried && !isAuthCall && tokens.refresh) {
      original._retried = true
      refreshing = refreshing ?? refreshTokens().finally(() => { refreshing = null })
      const fresh = await refreshing
      if (fresh) { original.headers.Authorization = `Bearer ${fresh}`; return api(original) }
      onSessionLost?.()
    }
    return Promise.reject(error)
  },
)

export interface ApiError { status: number; code: string; message: string; fields: Record<string, string>; requestId?: string }

export function apiError(e: unknown): ApiError {
  if (axios.isAxiosError(e)) {
    if (!e.response) return { status: 0, code: 'network', message: 'Cannot reach the server. Check your connection and try again.', fields: {} }
    const d = e.response.data as { detail?: unknown; code?: string; errors?: { field: string; message: string }[]; request_id?: string } | Blob
    if (d instanceof Blob || typeof d !== 'object' || d === null) return { status: e.response.status, code: 'error', message: 'Something went wrong. Please try again.', fields: {} }
    const fields: Record<string, string> = {}
    d.errors?.forEach((x) => { fields[x.field] = x.message })
    return { status: e.response.status, code: d.code ?? 'error', message: typeof d.detail === 'string' ? d.detail : 'Something went wrong. Please try again.', fields, requestId: d.request_id }
  }
  return { status: 0, code: 'unknown', message: e instanceof Error ? e.message : 'Unexpected error', fields: {} }
}

export const errMsg = (e: unknown) => apiError(e).message

export const mediaUrl = (u?: string | null) => (!u ? '' : u.startsWith('http') ? u : `${MEDIA_BASE}${u}`)

export async function downloadBlob(path: string, filename: string, params?: Record<string, unknown>) {
  const r = await api.get(path, { responseType: 'blob', params })
  const url = URL.createObjectURL(r.data as Blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export const get = async <T = any>(url: string, params?: Record<string, unknown>) => (await api.get<T>(url, { params, paramsSerializer: { indexes: null } })).data
export const post = async <T = any>(url: string, body?: unknown) => (await api.post<T>(url, body)).data
export const put = async <T = any>(url: string, body?: unknown) => (await api.put<T>(url, body)).data
export const patch = async <T = any>(url: string, body?: unknown) => (await api.patch<T>(url, body)).data
export const del = async <T = any>(url: string) => (await api.delete<T>(url)).data
