import type { Metadata } from 'next'
import WishlistPage from '@/components/dashboard/wishlist/wishlist-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

// This page re-checks the session before rendering the seller wishlist.
export const instant = false

export const metadata: Metadata = {
  title: 'My wishlist | Bechedaw.com',
  description: 'Listings you saved on Bechedaw.',
}

export default async function SellerWishlistPage() {
  await requireDashboardRole('seller')
  return <WishlistPage />
}