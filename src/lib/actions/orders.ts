import { request, requestApp } from '@/lib/api/client'
import type { Order } from '@/lib/api/orders'

export function markSaleDelivered(orderId: string) {
  return requestApp<{ order: Order }>(
    `/orders/sales/${encodeURIComponent(orderId)}/deliver`,
    { method: 'PATCH' },
  )
}

export function markAdminOrderDelivered(orderId: string) {
  return request<{ order: Order }>(
    `/orders/${encodeURIComponent(orderId)}/deliver`,
    { method: 'PATCH' },
  )
}
