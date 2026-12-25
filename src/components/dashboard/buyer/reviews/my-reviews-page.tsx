'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ImageOff, Pencil, Trash2 } from 'lucide-react'

import { formatDate } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import ReviewModal from '@/components/dashboard/buyer/orders/review-modal'
import { Stars } from '@/components/dashboard/reviews/stars'
import { ReviewsEmpty, ReviewsError, ReviewsLoading, ReviewsPagination } from '@/components/dashboard/reviews/states'
import { deleteReview } from '@/lib/actions/reviews'
import { getMyReviews, type Review } from '@/lib/api/reviews'
import type { Order } from '@/lib/api/orders'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

function reviewToOrder(review: Review): Order {
  return {
    id: review.orderId,
    listingId: review.listingId,
    title: review.productName ?? 'Reviewed product',
    image: review.productImage ?? null,
    paymentStatus: 'paid',
    total: 0,
    currency: 'BDT',
    status: 'delivered',
    createdAt: review.date,
    paidAt: null,
    sellerName: review.sellerName,
    review,
  }
}

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState({ totalReviews: 0, averageRating: 0 })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [editing, setEditing] = useState<Review | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Review | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setLoadError(null)
      getMyReviews(page)
        .then((res) => {
          if (cancelled) return
          setReviews(res.data)
          setStats(res.stats)
          setTotalPages(res.totalPages)
        })
        .catch((e: unknown) => {
          if (!cancelled) setLoadError(errorMessage(e))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })
    return () => {
      cancelled = true
    }
  }, [page, reloadKey])

  const handleSaved = (_orderId: string, review: Review) => {
    setReviews((current) => current.map((item) => (item.id === review.id ? { ...item, ...review } : item)))
    setReloadKey((key) => key + 1)
  }

  const handleDeleted = (reviewId: string) => {
    setReviews((current) => current.filter((item) => item.id !== reviewId))
    setReloadKey((key) => key + 1)
  }

  const confirmDelete = async () => {
    if (!deleting || deleteBusy) return
    setDeleteBusy(true)
    try {
      await deleteReview(deleting.id)
      toast.success('Review deleted', { description: deleting.productName ?? 'Review removed' })
      handleDeleted(deleting.id)
      setDeleting(null)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-secondary-700">Feedback</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">My Reviews</h1>
          <p className="mt-1 text-sm text-ink-500">
            View and manage reviews you have shared for delivered purchases.
          </p>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-ink-500">Total reviews</p>
          <p className="mt-1.5 font-heading text-2xl font-bold tabular-nums text-ink-900">{stats.totalReviews}</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-ink-500">Average rating</p>
          <div className="mt-1.5 flex items-center gap-2">
            <p className="font-heading text-2xl font-bold tabular-nums text-ink-900">
              {stats.averageRating.toFixed(1)}
            </p>
            <Stars value={stats.averageRating} />
          </div>
        </div>
      </div>

      {loading ? (
        <ReviewsLoading />
      ) : loadError ? (
        <ReviewsError message={loadError} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : reviews.length === 0 ? (
        <ReviewsEmpty
          title="You haven't written any reviews yet"
          description="After a delivered order, you can review the product from My Orders."
        />
      ) : (
        <>
          <ul className="space-y-4">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <Link
                    href={`/browse-listings/${review.listingId}`}
                    className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 ring-1 ring-ink-100"
                  >
                    {review.productImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={review.productImage} alt={review.productName ?? 'Product'} className="h-full w-full object-cover" />
                    ) : (
                      <ImageOff className="h-6 w-6 text-ink-300" aria-hidden />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <Link href={`/browse-listings/${review.listingId}`} className="text-base font-semibold text-ink-900 hover:text-primary-800">
                          {review.productName ?? 'Product'}
                        </Link>
                        <p className="mt-1 text-sm text-ink-500">Sold by {review.sellerName ?? 'Seller'}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Stars value={review.rating} />
                          <span className="text-xs font-semibold tabular-nums text-ink-700">{review.rating.toFixed(1)}</span>
                        </div>
                        <p className="mt-1 text-xs text-ink-500">{formatDate(review.date)}</p>
                      </div>
                    </div>

                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">{review.comment}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setEditing(review)
                          setModalOpen(true)
                        }}
                        className="h-9 rounded-xl"
                      >
                        <Pencil className="h-4 w-4" aria-hidden />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDeleting(review)}
                        className="h-9 rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                        Delete
                      </Button>
                      <Link
                        href={`/browse-listings/${review.listingId}`}
                        className="inline-flex h-9 items-center rounded-xl border border-ink-200 px-4 text-xs font-semibold text-ink-700 hover:border-primary-600 hover:text-primary-800"
                      >
                        View product
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <ReviewsPagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ReviewModal
        key={`${editing?.id ?? 'none'}-${editing?.updatedAt ?? editing?.date ?? 'new'}-${modalOpen}`}
        order={editing ? reviewToOrder(editing) : null}
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open)
          if (!open) setEditing(null)
        }}
        onSaved={handleSaved}
        onDeleted={(orderId) => {
          const target = reviews.find((r) => r.orderId === orderId)
          if (target) handleDeleted(target.id)
        }}
      />

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !deleteBusy && !open && setDeleting(null)}>
        <DialogContent className="rounded-2xl border border-ink-100 bg-white p-4 sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900">Delete this review?</DialogTitle>
            <DialogDescription className="text-sm text-ink-500">
              This removes your rating and comment for {deleting?.productName ?? 'this product'}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
            <Button type="button" variant="outline" disabled={deleteBusy} onClick={() => setDeleting(null)} className="h-10 rounded-xl">
              Cancel
            </Button>
            <Button type="button" variant="destructive" disabled={deleteBusy} onClick={confirmDelete} className="h-10 rounded-xl bg-rose-600 text-white hover:bg-rose-700">
              {deleteBusy ? 'Deleting...' : 'Delete review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
