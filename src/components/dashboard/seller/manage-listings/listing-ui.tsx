import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import type { Listing, StatusOption } from './types'

export const formatDate = (value: string | null) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export const formatCurrency = (value: number) => `৳ ${value.toLocaleString('en-BD')}`

const statusStyles: Record<Exclude<StatusOption, 'All'>, string> = {
  Pending: 'border-secondary-300/50 bg-secondary-300/15 text-secondary-700',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-700',
  Sold: 'border-ink-200 bg-ink-100 text-ink-700',
}

export function StatusBadge({ status }: { status: Listing['status'] }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1) as Exclude<StatusOption, 'All'>
  return (
    <Badge variant="outline" className={cn('font-medium capitalize', statusStyles[label])}>
      {label}
    </Badge>
  )
}

const conditionStyles: Record<Listing['condition'], string> = {
  new: 'border-primary-100 bg-primary-50 text-primary-800',
  'like-new': 'border-primary-100 bg-primary-50 text-primary-700',
  used: 'border-ink-200 bg-ink-50 text-ink-700',
  refurbished: 'border-secondary-300/50 bg-secondary-300/10 text-secondary-700',
}

export function ConditionBadge({ condition }: { condition: Listing['condition'] }) {
  return (
    <Badge variant="outline" className={cn('font-medium capitalize', conditionStyles[condition])}>
      {condition.replace('-', ' ')}
    </Badge>
  )
}

export function ListingThumb({ listing, className }: { listing: Listing; className?: string }) {
  const image = listing.images[0]

  return (
    <span
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-100',
        className,
      )}
    >
      {image ? (
        // Product images are user-supplied remote URLs; next/image would need remotePatterns.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-xs font-semibold text-ink-400">No image</span>
      )}
    </span>
  )
}
