import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import ListingDetailsView from '@/components/public/listing-details/listing-details-view'
import { getListingDetail } from '@/lib/data/listing-details'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection()
  const { id } = await params
  const result = await getListingDetail(id)

  if (!result) return { title: 'Listing not found | Bechedaw.com' }

  return {
    title: `${result.listing.title} | Bechedaw.com`,
    description: result.listing.description.slice(0, 155),
  }
}

async function ListingDetailContent({ params }: Props) {
  await connection()
  const { id } = await params
  const result = await getListingDetail(id)

  if (!result) notFound()

  return <ListingDetailsView listing={result.listing} related={result.related} />
}

export default function ListingDetailPage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-ink-50/60" />}>
      <ListingDetailContent {...props} />
    </Suspense>
  )
}
