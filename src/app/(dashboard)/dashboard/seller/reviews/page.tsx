import type { Metadata } from 'next'
import CustomerReviewsPage from '@/components/dashboard/seller/reviews/customer-reviews-page'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Customer Reviews | Bechedaw.com',
  description: 'See buyer feedback for your listings on Bechedaw.com.',
}

export default async function SellerReviewsRoute() {
  await requireApprovedSeller()
  return <CustomerReviewsPage />
}
