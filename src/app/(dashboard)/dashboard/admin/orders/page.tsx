import type { Metadata } from 'next'
import ManageOrders from '@/components/dashboard/admin/manage-orders/manage-orders'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Manage Orders | Bechedaw.com',
  description: 'Review and manage marketplace orders on Bechedaw.com.',
}

export default async function AdminOrdersPage() {
  await requireDashboardRole('admin')
  return <ManageOrders />
}
