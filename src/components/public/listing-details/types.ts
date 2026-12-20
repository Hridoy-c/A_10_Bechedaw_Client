export type ListingStatus = 'available' | 'sold' | 'unavailable'

export type ListingSeller = {
  id: string
  name: string
  image: string | null
  rating: number | null
  reviewCount: number
  verified: boolean
  memberSince: string | null
}

export type ListingReview = {
  id: string
  author: string
  authorImage?: string | null
  rating: number
  comment: string
  date: string
}

export type ListingReviewSummary = {
  averageRating: number
  totalReviews: number
  distribution: Record<1 | 2 | 3 | 4 | 5, number>
}

export type ListingSpec = { label: string; value: string }

export type ListingDetail = {
  id: string
  title: string
  description: string
  price: number
  category: string
  condition: string
  brand: string | null
  model: string | null
  location: string
  postedAt: string
  views: number
  status: ListingStatus
  images: string[]
  specs: ListingSpec[]
  seller: ListingSeller
  reviews: ListingReview[]
  reviewSummary?: ListingReviewSummary
}

export type RelatedListing = {
  id: string
  title: string
  price: number
  category: string
  condition: string
  image: string | null
}
