import type { Metadata } from 'next'
import BuyerOrdersPage from '@/components/dashboard/buyer/orders/buyer-orders-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'My Purchases | Bechedaw.com',
  description: 'Track your purchases and review delivered items on Bechedaw.com.',
}

export default async function SellerPurchasesRoute() {
  await requireDashboardRole('seller')
  return <BuyerOrdersPage />
}
