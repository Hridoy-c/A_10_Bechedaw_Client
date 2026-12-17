'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { authClient } from '@/lib/auth-client'
import { toDashboardRole } from '@/lib/dashboard-role'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { menuItemsByRole } from './dashboard-sidebar'

const DashboardHeader = () => {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const role = toDashboardRole(session?.user?.role)

  // Pick the longest matching menu href so nested routes resolve correctly
  const current = [...menuItemsByRole[role]]
    .sort((a, b) => b.href.length - a.href.length)
    .find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur md:px-6">
      <SidebarTrigger className="text-[#0F1F2E] hover:bg-[#167D76]/10 hover:text-[#167D76]" />
      <div className="h-5 w-px bg-slate-200" aria-hidden />
      <h1 className="text-base font-semibold text-[#0F1F2E] md:text-lg">
        {current?.label ?? 'Dashboard'}
      </h1>

      <div className="ml-auto flex items-center gap-3">
        <Link
          href="/listings"
          className="hidden rounded-lg bg-[#FFA51F] px-4 py-2 text-sm font-semibold text-[#0F1F2E] shadow-sm transition hover:bg-[#ffb340] hover:shadow-md sm:inline-block"
        >
          Browse Listings
        </Link>
      </div>
    </header>
  )
}

export default DashboardHeader