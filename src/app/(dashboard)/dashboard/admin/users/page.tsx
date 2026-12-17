import ManageUsers from '@/components/dashboard/admin/manage-users/manage-users'
import type { Metadata } from 'next'


export const metadata: Metadata = {
  title: 'Manage Users | Bechedaw',
}

export default function AdminUsersPage() {
  return <ManageUsers />
}