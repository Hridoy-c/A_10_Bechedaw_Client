
import type { Metadata } from 'next'

import SellerSalesPage from '@/components/dashboard/seller/sales/seller-sales-page'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Seller Sales | Bechedaw',
  description: 'View and manage your marketplace sales.',
}

export default async function SellerSalesRoute() {
  await requireApprovedSeller()

  return <SellerSalesPage />
}
