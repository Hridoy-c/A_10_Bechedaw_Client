import { request, requestApp } from '@/lib/api/client'
import type { Review } from '@/lib/api/reviews'

export type OrderStatus = 'pending' | 'paid' | 'delivered' | 'cancelled' | 'refunded' | string

export type OrderDelivery = {
  fullName?: string
  email?: string
  phone?: string
  division?: string
  district?: string
  area?: string
  address?: string
  instructions?: string | null
}

export type Order = {
  id: string
  listingId: string
  title: string
  image: string | null
  total: number
  currency: string
  status: OrderStatus
  delivery?: OrderDelivery | null
  createdAt: string | null
  paidAt: string | null
  deliveredAt?: string | null
  buyerName?: string
  sellerName?: string
  review?: Review | null
}

export type AdminOrdersStats = {
  total: number
  paid: number
  delivered: number
  refunded: number
}

export const getOrderBySession = (sessionId: string) =>
  requestApp<{ order: Order }>(`/orders/by-session/${encodeURIComponent(sessionId)}`)

export const getMyOrders = (page = 1) =>
  requestApp<{ data: Order[]; total: number; totalPages: number }>(`/orders/my?page=${page}`)

export const getMySales = (page = 1, status?: string) => {
  const qs = new URLSearchParams({ page: String(page) })
  if (status && status !== 'all') qs.set('status', status)
  return requestApp<{ data: Order[]; total: number; totalPages: number }>(`/orders/sales?${qs}`)
}

export const getAdminOrders = (params: { page?: number; status?: string; search?: string } = {}) => {
  const qs = new URLSearchParams({ page: String(params.page ?? 1) })
  if (params.status && params.status !== 'all') qs.set('status', params.status)
  if (params.search?.trim()) qs.set('search', params.search.trim())
  return request<{
    data: Order[]
    stats: AdminOrdersStats
    total: number
    totalPages: number
  }>(`/orders?${qs}`)
}
