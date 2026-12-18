import { requestApp } from '@/lib/api/client'
import type { ListingPayload, SellerListing } from '@/lib/api/listings'

export function createListing(payload: ListingPayload) {
  return requestApp<{ listing: SellerListing }>('/listings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateListing(id: string, payload: Partial<ListingPayload>) {
  return requestApp<{ listing: SellerListing }>(`/listings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteListing(id: string) {
  return requestApp<{ id: string; deleted: boolean }>(`/listings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
