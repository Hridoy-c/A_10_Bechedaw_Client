'use client'

import Link from 'next/link'
import { Eye, ImageOff, MapPin, PackageX, ShoppingBag, Store, Trash2 } from 'lucide-react'

import { formatPrice } from '@/components/public/browse-listings/ListingCard'
import { Button } from '@/components/ui/button'
import type { WishlistItem } from '@/lib/api/wishlist'
import { cn } from '@/lib/utils'

import { AVAILABILITY_META, CONDITION_STYLES, conditionLabel } from './wishlist-ui'

type Props = {
  item: WishlistItem
  onRemove: (item: WishlistItem) => void
  onBuy: (item: WishlistItem) => void
}

export default function WishlistCard({ item, onRemove, onBuy }: Props) {
  const { listing } = item

  // The listing was deleted by its seller or an admin.
  if (!listing) {
    return (
      <article className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-white p-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-50 text-ink-500">
          <PackageX className="h-6 w-6" aria-hidden />
        </span>
        <h3 className="mt-3 font-heading text-base font-semibold text-ink-900">Listing no longer available</h3>
        <p className="mt-1 text-sm text-ink-500">This item was removed and can&apos;t be viewed or bought.</p>
        <Button type="button" variant="outline" onClick={() => onRemove(item)} className="mt-4">
          <Trash2 className="h-4 w-4" aria-hidden />
          Remove from wishlist
        </Button>
      </article>
    )
  }

  const available = item.availability === 'available'
  const availability = AVAILABILITY_META[item.availability]
  const condition = conditionLabel(listing.condition)

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl hover:shadow-primary-900/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-50">
        {listing.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.image}
            alt={listing.title}
            className={cn(
              'h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none',
              !available && 'opacity-70 grayscale',
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-300">
            <ImageOff className="h-10 w-10" aria-hidden />
          </div>
        )}

        <span
          className={cn(
            'absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm',
            CONDITION_STYLES[condition] ?? 'bg-ink-700 text-white',
          )}
        >
          {condition}
        </span>

        {!available && (
          <span className="absolute inset-x-0 bottom-0 bg-ink-900/70 py-1.5 text-center text-xs font-semibold uppercase tracking-wider text-white">
            {item.availability === 'sold' ? 'Sold' : 'Currently unavailable'}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
          {listing.category || 'Uncategorized'}
        </p>
        <h3 className="line-clamp-2 font-heading text-base font-semibold leading-snug text-ink-900">
          {listing.title}
        </h3>
        <p className="font-heading text-xl font-bold text-primary-900">{formatPrice(listing.price)}</p>

        <div className="mt-1 space-y-1 text-sm text-ink-600">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-600" aria-hidden />
            {listing.location || '—'}
          </p>
          <p className="flex items-center gap-1.5">
            <Store className="h-3.5 w-3.5 shrink-0 text-primary-600" aria-hidden />
            {listing.sellerName}
          </p>
        </div>

        <span
          className={cn(
            'mt-2 w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1',
            availability.className,
          )}
        >
          {availability.label}
        </span>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/browse-listings/${listing.id}`}
            className={cn(
              'inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white text-sm font-semibold text-ink-800 transition hover:bg-ink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600',
              !available && 'col-span-2',
            )}
          >
            <Eye className="h-4 w-4" aria-hidden />
            View details
          </Link>

          {available && (
            <Button
              type="button"
              onClick={() => onBuy(item)}
              className="h-10 rounded-xl bg-primary-700 text-white hover:bg-primary-900"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden />
              Buy now
            </Button>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={() => onRemove(item)}
          className="mt-1 h-9 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Remove from wishlist
        </Button>
      </div>
    </article>
  )
}