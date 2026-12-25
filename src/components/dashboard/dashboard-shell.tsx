'use client'

import { useState, type ReactNode } from 'react'

import type { DashboardRole, DashboardUser } from '@/lib/dashboard-role'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import DashboardHeader from './dashboard-header'
import DashboardLoading from './dashboard-loading'
import DashboardSidebar from './dashboard-sidebar'

type DashboardShellProps = {
  role: DashboardRole
  user: DashboardUser
  children: ReactNode
}

export default function DashboardShell({
  role,
  user,
  children,
}: DashboardShellProps) {
  // role/user come from the server session cookie, so they exist on first render.
  const [authReady] = useState(() => Boolean(role && user))

  if (!authReady) return <DashboardLoading />

  return (
    <SidebarProvider>
      <DashboardSidebar role={role} user={user} />
      <SidebarInset className="min-w-0 overflow-x-hidden bg-[#F4F7F9]">
        <DashboardHeader role={role} />
        <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
