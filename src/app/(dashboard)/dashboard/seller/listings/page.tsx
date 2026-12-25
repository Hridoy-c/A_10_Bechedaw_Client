import type { Metadata } from 'next'
import ManageListings from '@/components/dashboard/seller/manage-listings/manage-listings'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'My listings | Bechedaw.com',
  description: 'Manage your Bechedaw product listings.',
}

export default async function SellerListingsPage() {
  await requireApprovedSeller()
  return <ManageListings />
}
