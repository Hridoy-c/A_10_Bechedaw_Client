import type { Metadata } from 'next'
import ManageListings from '@/components/dashboard/admin/manage-listings/manage-listings'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Manage Listings | Bechedaw',
}

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ sellerId?: string }>
}) {
  await requireDashboardRole('admin')
  const { sellerId } = await searchParams
  return <ManageListings sellerId={sellerId} />
}