import { requestApp } from '@/lib/api/client'

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'refunded' | string

export type Order = {
  id: string
  listingId: string
  title: string
  image: string | null
  total: number
  currency: string
  status: OrderStatus
  createdAt: string | null
  paidAt: string | null
}

export const getOrderBySession = (sessionId: string) =>
  requestApp<{ order: Order }>(`/orders/by-session/${encodeURIComponent(sessionId)}`)

export const getMyOrders = (page = 1) =>
  requestApp<{ data: Order[]; total: number; totalPages: number }>(`/orders/my?page=${page}`)

export const getMySales = (page = 1) =>
  requestApp<{ data: Order[]; total: number; totalPages: number }>(`/orders/sales?page=${page}`)