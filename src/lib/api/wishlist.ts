import { requestApp } from '@/lib/api/client'

export type WishlistAvailability = 'available' | 'sold' | 'unavailable' | 'removed'

export type WishlistListing = {
  id: string
  title: string
  price: number
  category: string
  condition: string
  location: string
  image: string | null
  sellerName: string
}

export type WishlistItem = {
  listingId: string
  wishlistedAt: string | null
  availability: WishlistAvailability
  // null when the listing has been deleted
  listing: WishlistListing | null
}

export async function getWishlist() {
  return requestApp<{ data: WishlistItem[]; total: number }>('/wishlist')
}