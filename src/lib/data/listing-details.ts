import { cache } from 'react'

import type {
  ListingDetail,
  RelatedListing,
} from '@/components/public/listing-details/types'
import { conditionLabel, getPublicListing } from '@/lib/api/public-listings'

export type ListingDetailResult = { listing: ListingDetail; related: RelatedListing[] }

/** Returns null only when the API says the listing doesn't exist; other errors bubble up. */
export const getListingDetail = cache(async (id: string): Promise<ListingDetailResult | null> => {
  try {
    const { listing, related } = await getPublicListing(id)
    const condition = conditionLabel(listing.condition)

    return {
      listing: {
        id: listing.id,
        title: listing.title,
        description: listing.description,
        price: listing.price,
        category: listing.category,
        condition,
        brand: null,
        model: null,
        location: listing.location,
        postedAt: listing.createdAt ?? '',
        views: listing.views,
        status: listing.status,
        images: listing.images,
        specs: [
          { label: 'Category', value: listing.category || '—' },
          { label: 'Condition', value: condition },
          { label: 'Location', value: listing.location || '—' },
        ],
        seller: {
          id: listing.seller.id,
          name: listing.seller.name,
          image: listing.seller.image,
          rating: listing.seller.rating ?? null,
          reviewCount: listing.seller.reviewCount ?? 0,
          verified: listing.seller.verified,
          memberSince: listing.seller.memberSince,
        },
        reviews: (listing.reviews ?? []).map((review) => ({
          id: review.id,
          author: review.author,
          authorImage: review.authorImage,
          rating: review.rating,
          comment: review.comment,
          date: review.date,
        })),
        reviewSummary: listing.reviewSummary,
      },
      related: related.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        category: item.category,
        condition: conditionLabel(item.condition),
        image: item.image,
      })),
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'Listing not found.') return null
    throw error
  }
})