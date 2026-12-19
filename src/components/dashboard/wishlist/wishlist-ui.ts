import type { WishlistAvailability } from '@/lib/api/wishlist'

const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  'like-new': 'Like New',
  used: 'Used',
  refurbished: 'Refurbished',
}

export const conditionLabel = (value: string) => CONDITION_LABELS[value] ?? value

export const CONDITION_STYLES: Record<string, string> = {
  New: 'bg-emerald-600 text-white',
  'Like New': 'bg-primary-700 text-white',
  Used: 'bg-ink-700 text-white',
  Refurbished: 'bg-violet-600 text-white',
}

export const AVAILABILITY_META: Record<WishlistAvailability, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  sold: { label: 'Sold', className: 'bg-rose-50 text-rose-700 ring-rose-200' },
  unavailable: { label: 'Unavailable', className: 'bg-ink-100 text-ink-700 ring-ink-200' },
  removed: { label: 'Removed', className: 'bg-ink-100 text-ink-700 ring-ink-200' },
}