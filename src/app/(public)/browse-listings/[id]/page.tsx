import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import ListingDetailsView from '@/components/public/listing-details/listing-details-view'
import { getListingDetail } from '@/lib/data/listing-details'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const listing = await getListingDetail(id)

  if (!listing) return { title: 'Listing not found | Bechedaw.com' }

  return {
    title: `${listing.title} | Bechedaw.com`,
    description: listing.description.slice(0, 155),
  }
}

export default async function ListingDetailPage({ params }: Props) {
  const { id } = await params
  const listing = await getListingDetail(id)

  if (!listing) notFound()

  return <ListingDetailsView listing={listing} />
}