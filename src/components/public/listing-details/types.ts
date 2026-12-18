export type ListingStatus = 'available' | 'sold' | 'unavailable'

export type ListingSeller = {
  id: string
  name: string
  image: string | null
  rating: number
  reviewCount: number
  verified: boolean
  memberSince: string
}

export type ListingReview = {
  id: string
  author: string
  rating: number
  comment: string
  date: string
}

export type ListingSpec = { label: string; value: string }

export type ListingDetail = {
  id: number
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
}

export type RelatedListing = {
  id: number
  title: string
  price: number
  category: string
  condition: string
  image: string | null
}export type ListingStatus = 'available' | 'sold' | 'unavailable'

export type ListingSeller = {
  id: string
  name: string
  image: string | null
  rating: number
  reviewCount: number
  verified: boolean
  memberSince: string
}

export type ListingReview = {
  id: string
  author: string
  rating: number
  comment: string
  date: string
}

export type ListingSpec = { label: string; value: string }

export type ListingDetail = {
  id: number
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
}

export type RelatedListing = {
  id: number
  title: string
  price: number
  category: string
  condition: string
  image: string | null
}