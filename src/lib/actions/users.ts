// Changes only (PATCH). Reads live in lib/api/users.ts.
import { request } from '../api/client'

const patch = (id: string, action: 'ban' | 'unban' | 'promote') =>
  request<unknown>(`/users/${encodeURIComponent(id)}/${action}`, { method: 'PATCH' })

export const banUser = (id: string) => patch(id, 'ban')
export const unbanUser = (id: string) => patch(id, 'unban')
export const promoteUser = (id: string) => patch(id, 'promote')
