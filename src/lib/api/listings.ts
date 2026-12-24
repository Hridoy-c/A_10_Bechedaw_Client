import { requestApp } from '@/lib/api/client'

export type ListingCondition = 'new' | 'like-new' | 'used' | 'refurbished'
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold'

export type SellerListing = {
  id: string
  title: string
  description: string
  categoryId: string
  categoryName: string
  condition: ListingCondition
  price: number
  location: string
  images: string[]
  status: ListingStatus
  rejectionReason: string | null
  views: number
  createdAt: string
  updatedAt: string
}

export type ListingPage = {
  data: SellerListing[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type MyListingsQuery = {
  search?: string
  status?: string
  sort?: string
  page?: number
  limit?: number
}

export type ListingPayload = {
  title: string
  description: string
  categoryId: string
  condition: ListingCondition
  price: number
  location: string
  images: string[]
}

export async function getMyListings(query: MyListingsQuery = {}) {
  const params = new URLSearchParams()
  if (query.search?.trim()) params.set('search', query.search.trim())
  if (query.status && query.status !== 'all') params.set('status', query.status)
  if (query.sort) params.set('sort', query.sort)
  if (query.page) params.set('page', String(query.page))
  if (query.limit) params.set('limit', String(query.limit))

  const suffix = params.toString()
  return requestApp<ListingPage>(`/listings/my-listings${suffix ? `?${suffix}` : ''}`)
}

export async function getListing(id: string) {
  return requestApp<{ listing: SellerListing }>(`/listings/${encodeURIComponent(id)}`)
}
