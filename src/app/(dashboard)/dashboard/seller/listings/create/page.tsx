import type { Metadata } from 'next'
import ListingForm from '@/components/dashboard/seller/listing-form/listing-form'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Create listing | Bechedaw.com',
  description: 'Add a new item to your Bechedaw storefront.',
}

export default async function CreateListingPage() {
  await requireApprovedSeller()
  return <ListingForm mode="create" />
}
