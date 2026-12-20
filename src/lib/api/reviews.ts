import { request, requestApp } from '@/lib/api/client'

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
  buyerName?: string
  buyerImage?: string | null
  sellerName?: string
  productName?: string
  productImage?: string | null
  lowRating?: boolean
}

export type ReviewDistribution = Record<1 | 2 | 3 | 4 | 5, number>

export type ReviewSort = 'newest' | 'oldest' | 'rating-high' | 'rating-low'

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

export type ReviewStats = {
  totalReviews: number
  averageRating: number
}

export type MyReviewsResponse = {
  data: Review[]
  stats: ReviewStats
  page: number
  limit: number
  total: number
  totalPages: number
}

export type SellerReviewProduct = {
  id: string
  title: string
  reviewCount: number
  averageRating: number
}

export type SellerReviewsResponse = {
  data: Review[]
  stats: ReviewStats
  distribution: ReviewDistribution
  products: SellerReviewProduct[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type SellerReviewsParams = {
  page?: number
  search?: string
  rating?: number | ''
  productId?: string
  sort?: ReviewSort
  from?: string
  to?: string
}

export type AdminReviewsStats = {
  totalReviews: number
  averageRating: number
  thisMonthReviews: number
  reportedReviews: number
}

export type AdminReviewsResponse = {
  data: Review[]
  stats: AdminReviewsStats
  total: number
  page: number
  limit: number
  totalPages: number
}

export type AdminReviewsParams = {
  page?: number
  search?: string
  rating?: number | ''
  from?: string
  to?: string
  sort?: ReviewSort
}

export function getListingReviews(listingId: string, page = 1, limit = 20) {
  return requestApp<ListingReviewsResponse>(
    `/reviews/listing/${encodeURIComponent(listingId)}?page=${page}&limit=${limit}`,
  )
}

export function getMyReviews(page = 1, limit = 20) {
  return requestApp<MyReviewsResponse>(`/reviews/my?page=${page}&limit=${limit}`)
}

export function getSellerReviews(params: SellerReviewsParams = {}) {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.rating) qs.set('rating', String(params.rating))
  if (params.productId) qs.set('productId', params.productId)
  if (params.sort) qs.set('sort', params.sort)
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  return requestApp<SellerReviewsResponse>(`/reviews/seller?${qs.toString()}`)
}

export function getAdminReviews(params: AdminReviewsParams = {}) {
  const qs = new URLSearchParams()
  qs.set('page', String(params.page ?? 1))
  if (params.search?.trim()) qs.set('search', params.search.trim())
  if (params.rating) qs.set('rating', String(params.rating))
  if (params.from) qs.set('from', params.from)
  if (params.to) qs.set('to', params.to)
  if (params.sort) qs.set('sort', params.sort)
  return request<AdminReviewsResponse>(`/reviews?${qs.toString()}`)
}
