import { CalendarDays, Eye, MapPin, Tag } from 'lucide-react'

import { cn } from '@/lib/utils'

import { CONDITION_STYLES, STATUS_META, formatDate, formatPrice, timeAgo } from './format'
import type { ListingDetail } from './types'

export default function ListingInfo({ listing }: { listing: ListingDetail }) {
  const status = STATUS_META[listing.status]
  const brandModel = [listing.brand, listing.model].filter(Boolean).join(' · ')

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary-700">{listing.category || 'Uncategorized'}</span>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-semibold',
            CONDITION_STYLES[listing.condition] ?? 'bg-ink-700 text-white',
          )}
        >
          {listing.condition}
        </span>
        <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold ring-1', status.className)}>
          {status.label}
        </span>
      </div>

      <h1 className="mt-3 font-heading text-2xl font-bold leading-tight tracking-tight text-ink-900 sm:text-3xl">
        {listing.title}
      </h1>
      {brandModel && <p className="mt-1 text-sm text-ink-500">{brandModel}</p>}

      <p className="mt-4 font-heading text-3xl font-bold text-primary-900 sm:text-4xl">
        {formatPrice(listing.price)}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="flex min-w-0 items-center gap-2 text-ink-600">
          <MapPin className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
          <dt className="sr-only">Location</dt>
          <dd className="min-w-0 break-words">{listing.location}</dd>
        </div>
        <div className="flex min-w-0 items-center gap-2 text-ink-600">
          <CalendarDays className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
          <dt className="sr-only">Posted</dt>
          <dd className="min-w-0" title={formatDate(listing.postedAt)}>Posted {timeAgo(listing.postedAt)}</dd>
        </div>
        <div className="flex min-w-0 items-center gap-2 text-ink-600">
          <Eye className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
          <dt className="sr-only">Views</dt>
          <dd className="min-w-0">{listing.views.toLocaleString('en-BD')} views</dd>
        </div>
        <div className="flex min-w-0 items-center gap-2 text-ink-600">
          <Tag className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
          <dt className="sr-only">Listing number</dt>
          <dd className="min-w-0 break-all">Listing #{listing.id}</dd>
        </div>
      </dl>
    </div>
  )
}