import ManageSellers from '@/components/dashboard/admin/manage-sellers/manage-sellers'
import { requireDashboardRole } from '@/lib/dashboard-session'

export const instant = false

export default async function AdminSellersPage() {
  await requireDashboardRole('admin')
  return <ManageSellers />
}
