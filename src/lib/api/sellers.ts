import type {
  SellerAction,
  SellerDetailsDto,
  SellerDto,
} from '@/components/dashboard/admin/manage-sellers/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/v1${path}`, {
    cache: 'no-store',
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!res.ok) {
    let message = 'Something went wrong. Please try again.'
    try {
      const body = await res.json()
      if (body?.error) message = body.error
    } catch {
      /* response wasn't JSON */
    }
    throw new Error(message)
  }

  return res.json() as Promise<T>
}

export const getAllSellers = () => request<{ count: number; sellers: SellerDto[] }>('/seller')

export const getSellerDetails = (id: string) =>
  request<SellerDetailsDto>(`/seller/${encodeURIComponent(id)}`)

/** approve | reject | suspend | ban | reactivate. `reason` is only used by reject. */
export const performSellerAction = (id: string, action: SellerAction, reason?: string) =>
  request<{ seller: SellerDto }>(`/seller/${encodeURIComponent(id)}/${action}`, {
    method: 'PATCH',
    body: JSON.stringify(action === 'reject' && reason?.trim() ? { reason: reason.trim() } : {}),
  })
