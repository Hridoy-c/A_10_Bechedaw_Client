import { requestApp } from '@/lib/api/client'

export type NotificationType =
  | 'order_paid'
  | 'order_confirmed'
  | 'order_shipped'
  | 'order_delivered'
  | 'order_cancelled'
  | 'order_refunded'
  | 'payment_failed'
  | 'payment_refunded'
  | 'seller_application_submitted'
  | 'seller_application_approved'
  | 'seller_application_rejected'
  | 'seller_application_suspended'
  | 'seller_application_reactivated'
  | 'seller_application_reconsidered'
  | 'listing_submitted'
  | 'listing_approved'
  | 'listing_rejected'

export type AppNotification = {
  id: string
  type: NotificationType
  title: string
  message: string
  href: string | null
  read: boolean
  readAt: string | null
  createdAt: string | null
}

export type NotificationListResponse = {
  data: AppNotification[]
  unreadCount: number
  page: number
  limit: number
  total: number
  totalPages: number
}

export type UnreadCountResponse = { unreadCount: number }

export const getNotifications = (params: { page?: number; limit?: number; unread?: boolean } = {}) => {
  const search = new URLSearchParams()
  if (params.page) search.set('page', String(params.page))
  if (params.limit) search.set('limit', String(params.limit))
  if (params.unread) search.set('unread', 'true')
  const qs = search.toString()
  return requestApp<NotificationListResponse>(`/notifications${qs ? `?${qs}` : ''}`)
}

export const getUnreadNotificationCount = () =>
  requestApp<UnreadCountResponse>('/notifications/unread-count')

export const markNotificationRead = (id: string) =>
  requestApp<{ notification: AppNotification; unreadCount: number }>(
    `/notifications/${encodeURIComponent(id)}/read`,
    { method: 'PATCH' },
  )

export const markAllNotificationsRead = () =>
  requestApp<{ modified: number; unreadCount: number }>('/notifications/read-all', {
    method: 'POST',
  })
