import type { Metadata } from 'next'
import SellerSalesPage from '@/components/dashboard/seller/orders/seller-sales-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'My Sales | Bechedaw.com',
  description: 'Manage orders placed for your listings on Bechedaw.com.',
}

export default async function SellerSalesRoute() {
  await requireDashboardRole('seller')
  return <SellerSalesPage />
}
