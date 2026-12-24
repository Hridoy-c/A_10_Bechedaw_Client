import type { Metadata } from 'next'

import BuyerPaymentsPage from '@/components/dashboard/buyer/payments/buyer-payments-page'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Payment History | Bechedaw.com',
  description: 'View your paid orders and payment receipt summaries on Bechedaw.com.',
}

export default async function BuyerPaymentsRoute() {
  await requireDashboardRole('buyer')
  return <BuyerPaymentsPage />
}
