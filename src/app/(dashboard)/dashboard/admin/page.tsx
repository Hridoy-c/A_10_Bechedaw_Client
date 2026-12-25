
import { Suspense } from 'react'

import DashboardOverview from '@/components/dashboard/DashboardOverview'
import { OverviewSkeleton } from '@/components/dashboard/overview/overview-ui'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata = {
  title: 'Admin dashboard | Bechedaw.com',
  description: 'Manage and monitor the Bechedaw marketplace.',
}

export default async function AdminDashboardPage() {
  await requireDashboardRole('admin')

  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <DashboardOverview role="admin" />
    </Suspense>
  )
}
