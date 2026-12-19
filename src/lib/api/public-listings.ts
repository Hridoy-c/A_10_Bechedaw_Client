import { requestApp } from '@/lib/api/client'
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
    verified: boolean
    memberSince: string | null
  }
}

const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  'like-new': 'Like New',
  used: 'Used',
  refurbished: 'Refurbished',
}

export const conditionLabel = (value: string) => CONDITION_LABELS[value] ?? value

export function getPublicListings() {
  return requestApp<{ data: PublicListingCard[]; total: number }>('/public/listings?limit=500')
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