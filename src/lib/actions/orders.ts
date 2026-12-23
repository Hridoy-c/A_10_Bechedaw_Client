import { request } from '@/lib/api/client'
import type { Order } from '@/lib/api/orders'

export function markAdminOrderDelivered(orderId: string) {
  return request<{ order: Order }>(
    `/orders/${encodeURIComponent(orderId)}/deliver`,
    { method: 'PATCH' },
  )
}
