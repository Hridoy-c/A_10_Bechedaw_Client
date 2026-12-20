'use client'

import Link from 'next/link'

import { formatDate } from '@/components/public/listing-details/format'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Stars } from '@/components/dashboard/reviews/stars'
import type { Review } from '@/lib/api/reviews'

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?'

export function ReviewCard({
  review,
  showSeller = false,
  actions,
}: {
  review: Review
  showSeller?: boolean
  actions?: React.ReactNode
}) {
  return (
    <li className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-start gap-3.5">
        <Avatar className="h-10 w-10 shrink-0 border border-ink-100">
          {review.buyerImage && <AvatarImage src={review.buyerImage} alt={review.buyerName ?? review.author} />}
          <AvatarFallback className="bg-primary-50 text-xs font-bold text-primary-900">
            {initials(review.buyerName ?? review.author ?? 'Buyer')}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-ink-900">{review.buyerName ?? review.author ?? 'Buyer'}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Stars value={review.rating} />
                <span className="text-xs font-semibold tabular-nums text-ink-600">{review.rating.toFixed(1)} / 5</span>
                {review.lowRating && (
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-700">
                    Low rating
                  </span>
                )}
              </div>
            </div>
            <time dateTime={review.date} className="text-xs font-medium text-ink-500">
              {formatDate(review.date)}
            </time>
          </div>

          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">{review.comment}</p>

          {(showSeller || review.productName || actions) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                {review.productName && (
                  <Link href={`/browse-listings/${review.listingId}`} className="font-semibold text-ink-800 hover:text-primary-800">
                    {review.productName}
                  </Link>
                )}
                {showSeller && <span>Seller: {review.sellerName ?? 'Seller'}</span>}
              </div>
              {actions}
            </div>
          )}
        </div>
      </div>
    </li>
  )
}
