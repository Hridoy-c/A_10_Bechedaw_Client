// GET requests only. Changes (ban / unban / promote) live in lib/actions/users.ts.
import { request } from './client'

// The page filters and paginates in the browser, so it asks for one large page.
export const getAllUsers = () => request<unknown>('/users?limit=500')

export const getUserById = (id: string) => request<unknown>(`/users/${encodeURIComponent(id)}`)

export const getUserOrders = (id: string) => request<unknown>(`/users/${encodeURIComponent(id)}/orders?limit=50`)
