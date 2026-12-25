import type { Metadata } from 'next'
import ProfileForm from '@/components/dashboard/seller/profile/profile-form'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Profile settings | Bechedaw.com',
  description: 'Update your Bechedaw seller profile.',
}

export default async function SellerProfilePage() {
  await requireApprovedSeller()
  return <ProfileForm />
}
