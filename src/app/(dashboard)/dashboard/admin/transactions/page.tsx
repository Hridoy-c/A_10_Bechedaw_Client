import type { Metadata } from 'next'
import ManageTransactions from '@/components/dashboard/admin/manage-transactions/manage-transactions'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Manage Transactions | Bechedaw.com',
  description: 'Monitor marketplace payments, transactions, and refunds.',
}

export default async function AdminTransactionsPage() {
  await requireDashboardRole('admin')
  return <ManageTransactions />
}