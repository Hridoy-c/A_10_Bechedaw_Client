import ProfileSettings from "@/components/dashboard/admin/profile-settings/profile-settings"
import { requireDashboardRole } from "@/lib/dashboard-session"

export const instant = false

export const metadata = { title: 'Profile Settings | Bechedaw Admin' }

export default async function AdminProfilePage() {
  await requireDashboardRole('admin')

  return <ProfileSettings />
}