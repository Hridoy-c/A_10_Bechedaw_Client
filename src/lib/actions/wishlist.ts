import { requestApp } from '@/lib/api/client'

export function addToWishlist(listingId: string) {
  return requestApp<{ listingId: string; added: boolean }>(`/wishlist/${listingId}`, {
    method: 'POST',
  })
}

export function removeFromWishlist(listingId: string) {
  return requestApp<{ listingId: string; removed: boolean }>(`/wishlist/${listingId}`, {
    method: 'DELETE',
  })
}