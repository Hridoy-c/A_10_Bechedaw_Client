import type { Metadata } from 'next'
import MyReviewsPage from '@/components/dashboard/buyer/reviews/my-reviews-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'My Reviews | Bechedaw.com',
  description: 'Manage the reviews you have left for delivered orders on Bechedaw.com.',
}

export default async function BuyerReviewsRoute() {
  await requireDashboardRole('buyer')
  return <MyReviewsPage />
}
