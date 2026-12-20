import Link from 'next/link'
import { MessageSquareText, Star } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

import { formatDate, initials } from './format'
import StarRating from './star-rating'
import type { ListingReview, ListingReviewSummary } from './types'

export default function ListingReviews({
  reviews,
  summary,
}: {
  reviews: ListingReview[]
  summary?: ListingReviewSummary
}) {
  const total = summary?.totalReviews ?? reviews.length
  const average =
    summary && summary.totalReviews > 0
      ? summary.averageRating
      : reviews.length
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : 0

  const distribution = ([5, 4, 3, 2, 1] as const).map((star) => ({
    star,
    count:
      summary?.distribution?.[star] ??
      reviews.filter((review) => Math.round(review.rating) === star).length,
  }))

  return (
    <section
      className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="reviews-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reviews-heading" className="font-heading text-lg font-semibold text-ink-900">
          Customer Reviews
        </h2>
        {total > 0 && (
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-900">
            {total} {total === 1 ? 'review' : 'reviews'}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary-100 bg-primary-50/60 px-4 py-3">
        <p className="text-xs text-ink-600">
          Purchased this item? Share your experience after delivery.
        </p>
        <Link
          href="/dashboard/buyer/orders"
          className="inline-flex h-8 items-center rounded-lg border border-primary-200 bg-white px-3 text-xs font-semibold text-primary-800 transition-colors hover:border-primary-600 hover:text-primary-900"
        >
          Write a review from My Orders
        </Link>
      </div>

      {total === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-ink-200 bg-ink-50/70 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary-700 ring-1 ring-ink-100">
            <MessageSquareText className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-3 font-semibold text-ink-900">No reviews yet</p>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            Verified buyer reviews will appear here after orders are delivered.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Summary & distribution */}
          <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-4 sm:p-5">
            <div className="flex items-baseline gap-2">
              <p className="font-heading text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">
                {average.toFixed(1)}
              </p>
              <span className="text-sm font-medium text-ink-500">/ 5</span>
            </div>

            <div className="mt-2">
              <StarRating value={average} className="h-5 w-5" />
            </div>
            <p className="mt-1.5 text-sm text-ink-600">
              Based on {total} verified {total === 1 ? 'review' : 'reviews'}
            </p>

            <ul className="mt-5 space-y-2" aria-label="Rating breakdown">
              {distribution.map(({ star, count }) => {
                const percent = total > 0 ? Math.round((count / total) * 100) : 0
                return (
                  <li key={star} className="flex items-center gap-2.5 text-xs text-ink-700">
                    <span className="inline-flex w-6 items-center gap-0.5 font-semibold tabular-nums">
                      {star}
                      <Star className="h-3 w-3 fill-secondary-400 text-secondary-400" aria-hidden />
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink-200/70">
                      <span
                        className="block h-full rounded-full bg-secondary-400 transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </span>
                    <span className="w-7 text-right tabular-nums text-ink-500">{count}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Individual review cards */}
          <ul className="space-y-4">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="rounded-xl border border-ink-100 bg-white p-4 transition-colors hover:border-ink-200 sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <Avatar className="h-10 w-10 shrink-0 border border-ink-100">
                    {review.authorImage && (
                      <AvatarImage src={review.authorImage} alt={review.author} />
                    )}
                    <AvatarFallback className="bg-primary-50 text-xs font-bold text-primary-900">
                      {initials(review.author)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink-900">{review.author}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <StarRating value={review.rating} className="h-3.5 w-3.5" />
                          <span className="text-xs font-semibold tabular-nums text-ink-600">
                            {review.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>

                      <time
                        dateTime={review.date}
                        className="text-xs font-medium text-ink-500"
                      >
                        {formatDate(review.date)}
                      </time>
                    </div>

                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                      {review.comment}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
