import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import ListingDetailsView from '@/components/public/listing-details/listing-details-view'
import { getListingDetail } from '@/lib/data/listing-details'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const result = await getListingDetail(id)

  if (!result) return { title: 'Listing not found | Bechedaw.com' }

  return {
    title: `${result.listing.title} | Bechedaw.com`,
    description: result.listing.description.slice(0, 155),
  }
}

export default async function ListingDetailPage({ params }: Props) {
  const { id } = await params
  const result = await getListingDetail(id)

  if (!result) notFound()

  return <ListingDetailsView listing={result.listing} related={result.related} />
}