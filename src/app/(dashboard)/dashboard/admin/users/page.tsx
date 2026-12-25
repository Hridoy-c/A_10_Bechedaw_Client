import ManageUsers from '@/components/dashboard/admin/manage-users/manage-users'
import type { Metadata } from 'next'
import { requireDashboardRole } from '@/lib/dashboard-session'


export const instant = false

export const metadata: Metadata = {
  title: 'Manage Users | Bechedaw',
}

export default async function AdminUsersPage() {
  await requireDashboardRole('admin')
  return <ManageUsers />
}