import type { SellerListing } from '@/lib/api/listings'

export type Listing = SellerListing

export const STATUS_OPTIONS = ['All', 'Pending', 'Approved', 'Rejected', 'Sold'] as const
export type StatusOption = (typeof STATUS_OPTIONS)[number]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'views', label: 'Most viewed' },
  { value: 'title', label: 'Title A–Z' },
] as const

export type ListingFilters = { status: StatusOption }

export const DEFAULT_FILTERS: ListingFilters = { status: 'All' }

export type ListingActionHandlers = {
  onView: (listing: Listing) => void
  onEdit: (listing: Listing) => void
  onDelete: (listing: Listing) => void
}
