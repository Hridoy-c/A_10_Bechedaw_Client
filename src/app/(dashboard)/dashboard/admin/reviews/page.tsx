import type { Metadata } from 'next'
import ManageReviews from '@/components/dashboard/admin/manage-reviews/manage-reviews'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Manage Reviews | Bechedaw.com',
  description: 'Moderate buyer reviews across the marketplace on Bechedaw.com.',
}

export default async function AdminReviewsPage() {
  await requireDashboardRole('admin')
  return <ManageReviews />
}
