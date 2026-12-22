import { requestApp } from '@/lib/api/client'
import type { Review, ReviewSummary } from '@/lib/api/reviews'
import type { Listing } from '@/components/public/browse-listings/types'

export type PublicListingCard = {
  id: string
  title: string
  description: string
  price: number
  categoryId: string
  category: string
  condition: string
  location: string
  views: number
  createdAt: string | null
  image: string | null
}

export type PublicListingDetail = PublicListingCard & {
  images: string[]
  status: 'available' | 'sold' | 'unavailable'
  seller: {
    id: string
    name: string
    image: string | null
    rating?: number | null
    reviewCount?: number
    verified: boolean
    memberSince: string | null
  }
  reviews?: Review[]
  reviewSummary?: ReviewSummary
}

export type PublicListingParams = {
  search?: string
  category?: string // category slug
  condition?: string // new | like-new | used | refurbished
  minPrice?: string | number
  maxPrice?: string | number
  location?: string
  sort?: string
  page?: number
  limit?: number
}

export type PublicListingsResponse = {
  data: PublicListingCard[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type PublicListingStats = {
  listings: number
  categories: number
}

const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  'like-new': 'Like New',
  used: 'Used',
  refurbished: 'Refurbished',
}

export const conditionLabel = (value: string) => CONDITION_LABELS[value] ?? value

export function getPublicListingStats() {
  return requestApp<PublicListingStats>('/public/listings/stats')
}

export function trackListingView(id: string) {
  return requestApp<{ views: number }>(
    `/public/listings/${encodeURIComponent(id)}/view`,
    { method: 'POST' },
  )
}

/** Search, filter, sort and pagination all happen on the API. */
export function getPublicListings(params: PublicListingParams = {}) {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    const text = String(value).trim()
    if (text) qs.set(key, text)
  }
  if (!qs.has('limit')) qs.set('limit', '500')

  return requestApp<PublicListingsResponse>(`/public/listings?${qs}`)
}

export function getPublicListing(id: string) {
  return requestApp<{ listing: PublicListingDetail; related: PublicListingCard[] }>(
    `/public/listings/${encodeURIComponent(id)}`,
  )
}

/** Adapts an API listing to the shape the browse page and ListingCard already use. */
export function toBrowseListing(item: PublicListingCard): Listing {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    price: item.price,
    category: item.category,
    condition: conditionLabel(item.condition),
    location: item.location,
    views: item.views,
    postedAt: item.createdAt ?? new Date(0).toISOString(),
    image: item.image ?? undefined,
  }
}