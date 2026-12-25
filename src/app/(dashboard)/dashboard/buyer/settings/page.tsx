import type { Metadata } from 'next'
import { requireDashboardRole } from '@/lib/dashboard-session'
import BuyerProfileSettings from '@/components/dashboard/buyer/profile-settings/buyer-profile-settings'

export const instant = false

export const metadata: Metadata = {
  title: 'Profile settings | Bechedaw.com',
  description: 'Manage your Bechedaw buyer profile and password.',
}

export default async function BuyerSettingsPage() {
  await requireDashboardRole('buyer')
  return <BuyerProfileSettings />
}