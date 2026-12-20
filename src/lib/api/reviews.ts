import { requestApp } from '@/lib/api/client'

export type Review = {
  id: string
  orderId: string
  listingId: string
  sellerId: string
  buyerId: string
  author: string
  authorImage: string | null
  rating: number
  comment: string
  date: string
  updatedAt: string | null
}

export type ReviewDistribution = Record<1 | 2 | 3 | 4 | 5, number>

export type ReviewSummary = {
  averageRating: number
  totalReviews: number
  distribution: ReviewDistribution
}

export type ListingReviewsResponse = ReviewSummary & {
  data: Review[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export function getListingReviews(listingId: string, page = 1, limit = 20) {
  return requestApp<ListingReviewsResponse>(
    `/reviews/listing/${encodeURIComponent(listingId)}?page=${page}&limit=${limit}`,
  )
}

export function getMyReviews(page = 1, limit = 20) {
  return requestApp<{ data: Review[]; page: number; limit: number; total: number; totalPages: number }>(
    `/reviews/my?page=${page}&limit=${limit}`,
  )
}
