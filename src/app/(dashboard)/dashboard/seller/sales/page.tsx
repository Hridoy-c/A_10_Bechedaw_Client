import type { Metadata } from 'next'

import SellerSalesPage from '@/components/dashboard/seller/sales/seller-sales-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const metadata: Metadata = {
  title: 'My Sales | Bechedaw',
  description: 'Manage your customer orders and seller sales.',
}

export default async function SellerSalesRoute() {
  await requireDashboardRole('seller')

  return <SellerSalesPage />
}