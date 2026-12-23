import type { Metadata } from 'next'

import BuyerOrderDetailsPage from '@/components/dashboard/buyer/orders/buyer-order-details-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Order Details | Bechedaw.com',
  description: 'View your order status, shipping details and review options.',
}

export default async function BuyerOrderDetailsRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireDashboardRole('buyer')
  const { id } = await params

  return <BuyerOrderDetailsPage orderId={id} />
}
