import { Suspense } from 'react'

import DashboardOverview from '@/components/dashboard/DashboardOverview'
import { OverviewSkeleton } from '@/components/dashboard/overview/overview-ui'

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <DashboardOverview role="admin" />
    </Suspense>
  )
}