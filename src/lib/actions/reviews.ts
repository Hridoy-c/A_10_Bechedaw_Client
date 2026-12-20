import { request, requestApp } from '@/lib/api/client'
import type { Review } from '@/lib/api/reviews'

export function createReview(payload: {
  orderId: string
  rating: number
  comment: string
}) {
  return requestApp<{ review: Review }>('/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateReview(
  reviewId: string,
  payload: { rating?: number; comment?: string },
) {
  return requestApp<{ review: Review }>(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteReview(reviewId: string) {
  return requestApp<{ deleted: boolean; id: string }>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    { method: 'DELETE' },
  )
}

export function deleteAdminReview(reviewId: string) {
  return request<{ deleted: boolean; id: string }>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    { method: 'DELETE' },
  )
}
