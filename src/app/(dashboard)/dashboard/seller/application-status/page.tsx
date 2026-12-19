import type { Metadata } from 'next'

import SellerApplicationStatusView from '@/components/dashboard/seller/seller-application-status'
import { requireSellerApplicationViewer } from '@/lib/dashboard-session'

// The seller application status depends on the authenticated session.
export const instant = false

export const metadata: Metadata = {
  title: 'Seller application status | Bechedaw.com',
  description: 'Track your Bechedaw seller application review.',
}

export default async function SellerApplicationStatusPage() {
  await requireSellerApplicationViewer()
  return <SellerApplicationStatusView />
}
