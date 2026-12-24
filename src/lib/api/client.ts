// Shared by lib/api (GET) and lib/actions (PATCH/POST/PUT/DELETE).
import { authClient } from '@/lib/auth-client'

// শেষের slash আর শেষের /api কেটে দেয়, তাই env তে /api থাকলেও সমস্যা নেই
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '')

let cached: { token: string; exp: number } | null = null

/** Logout এর সময় call করো, যাতে পরের ইউজার পুরনো token না পায়। */
export function clearAuthToken() {
  cached = null
}

function decodeExp(token: string): number {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const { exp } = JSON.parse(atob(base64))
  return exp * 1000
}

/** লগইন করা ইউজারের Better Auth JWT দেয়, লগআউট থাকলে null। */
export async function getAuthToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null
  if (cached && cached.exp > Date.now() + 30_000) return cached.token

  try {
    const { data, error } = await authClient.token()
    if (error || !data?.token) {
      // 401 মানে ইউজার লগইন করা নেই, এটা error না
      if (error?.status !== 401) {
        console.error('[auth] could not get token:', error ?? 'empty token')
      }
      cached = null
      return null
    }
    cached = { token: data.token, exp: decodeExp(data.token) }
    return data.token
  } catch (e) {
    console.error('[auth] token request failed:', e)
    cached = null
    return null
  }
}

export type ApiScope = 'admin' | 'app'

export async function request<T>(
  path: string,
  init?: RequestInit,
  scope: ApiScope = 'admin',
): Promise<T> {
  const token = await getAuthToken()
  const prefix = scope === 'admin' ? '/api/admin' : '/api'
  const url = `${API_URL}${prefix}${path}`

  let res: Response
  try {
    res = await fetch(url, {
      cache: 'no-store',
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    })
  } catch (e) {
    if (typeof e === 'object' && e !== null && (e as { digest?: string }).digest === 'HANGING_PROMISE_REJECTION') {
      throw e
    }
    console.error('[api] network error:', url, e)
    throw new Error(`Cannot reach the API at ${API_URL}. API server চালু আছে কিনা দেখো (CORS-ও হতে পারে)।`)
  }

  if (!res.ok) {
    let message = `Request failed (${res.status}) at ${url}`
    try {
      const body = await res.json()
      if (body?.error) message = body.error
    } catch {
      /* response JSON ছিল না */
    }
    console.error('[api] error response:', res.status, url)
    throw new Error(message)
  }

  return res.json() as Promise<T>
}

/** Seller/category/profile endpoints are mounted outside the admin-only router. */
export function requestApp<T>(path: string, init?: RequestInit): Promise<T> {
  return request<T>(path, init, 'app')
}