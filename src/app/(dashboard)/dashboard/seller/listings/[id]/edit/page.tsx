import type { Metadata } from 'next'
import ListingForm from '@/components/dashboard/seller/listing-form/listing-form'
import { requireApprovedSeller } from '@/lib/dashboard-session'

export const instant = false

export const metadata: Metadata = {
  title: 'Edit listing | Bechedaw.com',
  description: 'Update one of your Bechedaw listings.',
}

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireApprovedSeller()
  const { id } = await params

  return <ListingForm mode="edit" listingId={id} />
}
