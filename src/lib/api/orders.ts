
import { request, requestApp } from '@/lib/api/client'
import type { Review } from '@/lib/api/reviews'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentStatus =
  | 'unpaid'
  | 'paid'
  | 'failed'
  | 'refunded'

export type OrderDelivery = {
  name?: string
  fullName?: string
  email?: string
  phone?: string
  division?: string
  district?: string
  area?: string
  city?: string
  postalCode?: string
  address?: string
  instructions?: string | null
  note?: string | null
}

export type OrderSeller = {
  id: string
  name: string
  businessName: string | null
  image: string | null
}

export type Order = {
  id: string
  listingId: string
  buyerId?: string
  sellerId?: string
  title: string
  image: string | null
  total: number
  currency: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  method?: string
  delivery?: OrderDelivery | null

  createdAt: string | null
  updatedAt?: string | null
  paidAt: string | null
  confirmedAt?: string | null
  shippedAt?: string | null
  deliveredAt?: string | null
  cancelledAt?: string | null
  refundedAt?: string | null

  buyerName?: string
  sellerName?: string
  seller?: OrderSeller | null
  review?: Review | null
}

export type OrdersResponse = {
  data: Order[]
  total: number
  totalPages: number
  page?: number
  limit?: number
}

export type OrderActionResponse = {
  order: Order
}

/**
 * Get an order after successful Stripe checkout.
 */
export const getOrderBySession = (sessionId: string) =>
  requestApp<OrderActionResponse>(
    `/orders/by-session/${encodeURIComponent(sessionId)}`,
  )

/**
 * Buyer: Get my purchases.
 */
export const getMyOrders = (page = 1) =>
  requestApp<OrdersResponse>(
    `/orders/my?page=${page}`,
  )

/**
 * Buyer: Get one own order with seller and review details.
 */
export const getMyOrder = (orderId: string) =>
  requestApp<OrderActionResponse>(
    `/orders/my/${encodeURIComponent(orderId)}`,
  )

/**
 * Buyer: Confirm delivery.
 */
export const confirmDelivery = (orderId: string) =>
  requestApp<OrderActionResponse>(
    `/orders/my/${encodeURIComponent(orderId)}/confirm-delivery`,
    {
      method: 'PATCH',
    },
  )

/**
 * Seller: Get my sales.
 */
export const getMySales = (
  page = 1,
  status?: string,
) => {
  const qs = new URLSearchParams({
    page: String(page),
  })

  if (status && status !== 'all') {
    qs.set('status', status)
  }

  return requestApp<OrdersResponse>(
    `/orders/sales?${qs.toString()}`,
  )
}

/**
 * Seller: Confirm a paid pending order.
 */
export const confirmSale = (orderId: string) =>
  requestApp<OrderActionResponse>(
    `/orders/sales/${encodeURIComponent(orderId)}/confirm`,
    {
      method: 'PATCH',
    },
  )

/**
 * Seller: Mark a confirmed order as shipped.
 */
export const shipSale = (orderId: string) =>
  requestApp<OrderActionResponse>(
    `/orders/sales/${encodeURIComponent(orderId)}/ship`,
    {
      method: 'PATCH',
    },
  )

/**
 * Admin: Get all platform orders.
 */
/**
 * Admin: Get platform orders.
 * Optional filters: buyer userId and sellerId.
 */
export const getAdminOrders = (
  params: {
    page?: number
    status?: string
    search?: string
    userId?: string
    sellerId?: string
  } = {},
) => {
  const qs = new URLSearchParams({
    page: String(params.page ?? 1),
  })

  if (params.status && params.status !== 'all') {
    qs.set('status', params.status)
  }

  if (params.search?.trim()) {
    qs.set('search', params.search.trim())
  }

  if (params.userId?.trim()) {
    qs.set('userId', params.userId.trim())
  }

  if (params.sellerId?.trim()) {
    qs.set('sellerId', params.sellerId.trim())
  }

  return request<{
    data: Order[]
    stats: AdminOrdersStats
    total: number
    totalPages: number
  }>(
    `/orders?${qs.toString()}`,
  )
}


export type AdminOrdersStats = {
  total: number
  pending: number
  paid: number
  confirmed: number
  shipped: number
  delivered: number
  cancelled: number
  refunded: number
}