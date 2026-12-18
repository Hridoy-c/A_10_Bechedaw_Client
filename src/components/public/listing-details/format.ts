import type { ListingStatus } from './types'

export const formatPrice = (n: number) => `৳ ${n.toLocaleString('en-BD')}`

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatMonthYear = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })

export function timeAgo(value: string) {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  return months < 12 ? `${months} month${months > 1 ? 's' : ''} ago` : formatDate(value)
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'

export const CONDITION_STYLES: Record<string, string> = {
  New: 'bg-emerald-600 text-white',
  'Like New': 'bg-primary-700 text-white',
  Good: 'bg-primary-700 text-white',
  Fair: 'bg-secondary-500 text-white',
  Used: 'bg-ink-700 text-white',
  Refurbished: 'bg-violet-600 text-white',
}

export const STATUS_META: Record<ListingStatus, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  sold: { label: 'Sold', className: 'bg-rose-50 text-rose-700 ring-rose-200' },
  unavailable: { label: 'Unavailable', className: 'bg-ink-100 text-ink-700 ring-ink-200' },
}