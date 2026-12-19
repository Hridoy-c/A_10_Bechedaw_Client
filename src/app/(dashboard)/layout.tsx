import { Suspense, type ReactNode } from 'react'

import DashboardLoading from '@/components/dashboard/dashboard-loading'
import DashboardShell from '@/components/dashboard/dashboard-shell'
import { getDashboardSession } from '@/lib/dashboard-session'

// The shell must verify the session before it decides which dashboard to render.
export const instant = false

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
    </Suspense>
  )
}

async function AuthenticatedDashboard({ children }: { children: ReactNode }) {
  const { role, user } = await getDashboardSession()

  return (
    <DashboardShell role={role} user={user}>
      {children}
    </DashboardShell>
  )
}