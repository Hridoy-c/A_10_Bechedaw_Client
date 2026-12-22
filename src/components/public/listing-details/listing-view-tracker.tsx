'use client'

import { useEffect } from 'react'

import { trackListingView } from '@/lib/api/public-listings'

const memoryViewed = new Set<string>()

/**
 * Records one view per listing per browser session.
 * Keeps detail rendering independent from the tracking request.
 */
export default function ListingViewTracker({ listingId }: { listingId: string }) {
  useEffect(() => {
    if (!listingId) return

    const storageKey = `bechedaw:viewed-listing:${listingId}`

    try {
      if (window.sessionStorage.getItem(storageKey)) return
      window.sessionStorage.setItem(storageKey, '1')
    } catch {
      if (memoryViewed.has(listingId)) return
      memoryViewed.add(listingId)
    }

    void trackListingView(listingId).catch(() => {
      // View tracking is best-effort and must never break the listing page.
    })
  }, [listingId])

  return null
}
