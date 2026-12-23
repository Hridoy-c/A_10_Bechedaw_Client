import type { Metadata } from 'next'

import SellerPendingShipmentsPage from '@/components/dashboard/seller/shipments/seller-pending-shipments-page'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Pending Shipments | Bechedaw.com',
  description:
    'Confirm paid orders and mark eligible shipments as shipped from your seller dashboard.',
}

export default async function SellerPendingShipmentsRoute() {
  await requireApprovedSeller()

  return <SellerPendingShipmentsPage />
}
