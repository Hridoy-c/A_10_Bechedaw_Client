import { MessageSquareText } from 'lucide-react'

import { formatDate, initials } from './format'
import StarRating from './star-rating'
import type { ListingReview } from './types'

export default function ListingReviews({ reviews }: { reviews: ListingReview[] }) {
  const total = reviews.length
  const average = total ? reviews.reduce((sum, review) => sum + review.rating, 0) / total : 0
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => Math.round(review.rating) === star).length,
  }))

  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="font-heading text-lg font-semibold text-ink-900">
        Reviews &amp; ratings
      </h2>

      {total === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl bg-ink-50 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary-700 ring-1 ring-ink-100">
            <MessageSquareText className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-3 font-semibold text-ink-900">No reviews yet</p>
          <p className="mt-1 text-sm text-ink-500">Reviews from buyers will appear here.</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-8 lg:grid-cols-[240px_1fr]">
          <div>
            <p className="font-heading text-5xl font-bold text-ink-900">{average.toFixed(1)}</p>
            <div className="mt-2">
              <StarRating value={average} className="h-5 w-5" />
            </div>
            <p className="mt-1 text-sm text-ink-500">
              {total} review{total > 1 ? 's' : ''}
            </p>

            <ul className="mt-4 space-y-1.5" aria-label="Rating breakdown">
              {distribution.map(({ star, count }) => (
                <li key={star} className="flex items-center gap-2 text-xs text-ink-600">
                  <span className="w-3">{star}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100">
                    <span
                      className="block h-full rounded-full bg-secondary-400"
                      style={{ width: `${(count / total) * 100}%` }}
                    />
                  </span>
                  <span className="w-4 text-right">{count}</span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="divide-y divide-ink-100">
            {reviews.map((review) => (
              <li key={review.id} className="flex gap-3 py-5 first:pt-0 last:pb-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-900">
                  {initials(review.author)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-semibold text-ink-900">{review.author}</p>
                    <StarRating value={review.rating} className="h-3.5 w-3.5" />
                    <p className="text-xs text-ink-500">{formatDate(review.date)}</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{review.comment}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}