'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlertIcon,
  ClipboardListIcon,
  EyeIcon,
  ImageOff,
  Loader2Icon,
  SearchIcon,
  Trash2,
} from 'lucide-react'

import { formatDate } from '@/components/public/listing-details/format'
import { Stars } from '@/components/dashboard/reviews/stars'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { deleteAdminReview } from '@/lib/actions/reviews'
import { getAdminReviews, type AdminReviewsStats, type Review, type ReviewSort } from '@/lib/api/reviews'
import { cn } from '@/lib/utils'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

const selectClass =
  'h-10 rounded-xl border border-ink-200 bg-ink-50/70 px-3 text-sm text-ink-800 focus-visible:border-primary-700'

const emptyStats: AdminReviewsStats = {
  totalReviews: 0,
  averageRating: 0,
  thisMonthReviews: 0,
  reportedReviews: 0,
}

export default function ManageReviews() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState<AdminReviewsStats>(emptyStats)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [rating, setRating] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState<ReviewSort>('newest')

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [details, setDetails] = useState<Review | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleting, setDeleting] = useState<Review | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput)
      setPage(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setLoadError(null)
      getAdminReviews({
        page,
        search,
        rating: rating ? Number(rating) : '',
        from,
        to,
        sort,
      })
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
  }, [page, search, rating, from, to, sort, reloadKey])

  const hasFilters = Boolean(search || rating || from || to || sort !== 'newest')
  const resetFilters = () => {
    setSearchInput('')
    setSearch('')
    setRating('')
    setFrom('')
    setTo('')
    setSort('newest')
    setPage(1)
  }

  const confirmDelete = async () => {
    if (!deleting || deleteBusy) return
    setDeleteBusy(true)
    try {
      await deleteAdminReview(deleting.id)
      toast.success('Review deleted', {
        description: deleting.productName ?? 'The review was removed from the marketplace.',
      })
      setReviews((current) => current.filter((item) => item.id !== deleting.id))
      setDeleteOpen(false)
      setDeleting(null)
      if (reviews.length === 1 && page > 1) setPage((current) => current - 1)
      setReloadKey((key) => key + 1)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setDeleteBusy(false)
    }
  }

  const statCards = [
    { label: 'Total reviews', value: stats.totalReviews, tone: 'text-ink-900' },
    { label: 'Average rating', value: stats.averageRating.toFixed(1), tone: 'text-primary-800' },
    { label: 'This month', value: stats.thisMonthReviews, tone: 'text-emerald-700' },
    { label: 'Reported (low ratings)', value: stats.reportedReviews, tone: 'text-rose-700' },
  ]

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-secondary-700">Marketplace moderation</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">Manage Reviews</h1>
        <p className="mt-1 text-sm text-ink-500">
          Monitor buyer feedback and remove reviews that violate marketplace rules.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-ink-500">{stat.label}</p>
            <p className={cn('mt-1.5 font-heading text-2xl font-bold tabular-nums', stat.tone)}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search buyer, seller, or product"
              aria-label="Search reviews"
              className="h-10 rounded-xl border-ink-200 bg-ink-50/70 pl-9 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:flex">
            <label className="relative">
              <select
                value={rating}
                onChange={(e) => {
                  setRating(e.target.value)
                  setPage(1)
                }}
                aria-label="Filter by rating"
                className={`${selectClass} w-full appearance-none pr-8`}
              >
                <option value="">All ratings</option>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>{value} stars</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
            </label>
            <label>
              <span className="sr-only">From date</span>
              <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1) }} aria-label="Reviews from date" className={selectClass} />
            </label>
            <label>
              <span className="sr-only">To date</span>
              <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1) }} aria-label="Reviews to date" className={selectClass} />
            </label>
            <label className="relative">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as ReviewSort)
                  setPage(1)
                }}
                aria-label="Sort reviews"
                className={`${selectClass} w-full appearance-none pr-8`}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="rating-high">Highest rated</option>
                <option value="rating-low">Lowest rated</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
            </label>
          </div>
        </div>
        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={resetFilters} className="h-8 text-ink-600">
            Clear filters
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3" role="status" aria-live="polite">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="rounded-2xl border border-ink-100 bg-white p-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-11 w-11 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3.5 w-1/3" />
                </div>
                <Skeleton className="h-9 w-24 rounded-xl" />
              </div>
            </div>
          ))}
          <span className="sr-only">Loading reviews...</span>
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold text-ink-900">Couldn&apos;t load reviews</h2>
          <p className="mt-1 text-sm text-ink-500">{loadError}</p>
          <Button type="button" onClick={() => setReloadKey((k) => k + 1)} className="mt-5">Try again</Button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <ClipboardListIcon className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">
            {hasFilters ? 'No reviews match these filters' : 'No reviews yet'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            {hasFilters ? 'Try clearing your search or changing a filter.' : 'Buyer reviews will appear here once they are submitted.'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b border-ink-100 bg-ink-50/80 text-xs font-semibold text-ink-600">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">Buyer</th>
                    <th scope="col" className="px-4 py-3.5">Seller</th>
                    <th scope="col" className="px-4 py-3.5">Product</th>
                    <th scope="col" className="px-4 py-3.5">Rating</th>
                    <th scope="col" className="px-4 py-3.5">Comment</th>
                    <th scope="col" className="px-4 py-3.5">Date</th>
                    <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {reviews.map((review) => (
                    <tr key={review.id} className="hover:bg-ink-50/40">
                      <td className="px-4 py-3.5 font-medium text-ink-800">{review.buyerName ?? review.author ?? 'Buyer'}</td>
                      <td className="px-4 py-3.5 text-ink-700">{review.sellerName ?? 'Seller'}</td>
                      <td className="px-4 py-3.5">
                        <Link href={`/browse-listings/${review.listingId}`} className="block max-w-[180px] truncate font-semibold text-ink-900 hover:text-primary-800">
                          {review.productName ?? 'Product'}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <Stars value={review.rating} className="scale-90 origin-left" />
                          <span className="text-xs font-semibold tabular-nums text-ink-700">{review.rating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="max-w-[280px] px-4 py-3.5">
                        <span className="block truncate text-ink-700">{review.comment}</span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-500">{formatDate(review.date)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setDetails(review)
                              setDetailsOpen(true)
                            }}
                            className="h-8 rounded-lg px-2.5 text-xs"
                          >
                            <EyeIcon className="h-3.5 w-3.5" aria-hidden />
                            Details
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setDeleting(review)
                              setDeleteOpen(true)
                            }}
                            className="h-8 rounded-lg border-rose-200 px-2.5 text-xs text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <nav aria-label="Admin reviews pagination" className="flex items-center justify-between pt-1">
              <p className="text-xs text-ink-500">Page {page} of {totalPages}</p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-lg"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 rounded-lg"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="rounded-2xl border border-ink-100 bg-white p-4 sm:max-w-lg sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900">Review details</DialogTitle>
            <DialogDescription className="text-sm text-ink-500">Full feedback submitted by the buyer.</DialogDescription>
          </DialogHeader>
          {details && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-ink-50/70 p-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-ink-100">
                  {details.productImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={details.productImage} alt={details.productName ?? 'Product'} className="h-full w-full object-cover" />
                  ) : (
                    <ImageOff className="h-5 w-5 text-ink-300" aria-hidden />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink-900">{details.productName ?? 'Product'}</p>
                  <p className="text-xs text-ink-500">Buyer: {details.buyerName ?? details.author ?? 'Buyer'}</p>
                  <p className="text-xs text-ink-500">Seller: {details.sellerName ?? 'Seller'}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={details.rating} />
                <span className="text-sm font-semibold text-ink-800">{details.rating.toFixed(1)} / 5</span>
                {details.lowRating && (
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-700">Reported (low rating)</span>
                )}
                <span className="ml-auto text-xs text-ink-500">{formatDate(details.date)}</span>
              </div>
              <p className="whitespace-pre-line rounded-xl border border-ink-100 bg-white p-4 text-sm leading-relaxed text-ink-700">{details.comment}</p>
            </div>
          )}
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-4">
            <Button type="button" variant="outline" onClick={() => setDetailsOpen(false)} className="h-10 rounded-xl">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={(open) => !deleteBusy && !open && setDeleteOpen(false)}>
        <DialogContent className="rounded-2xl border border-ink-100 bg-white p-4 sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900">Delete this review?</DialogTitle>
            <DialogDescription className="text-sm text-ink-500">
              This permanently removes the review from {deleting?.productName ?? 'the listing'}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
            <Button type="button" variant="outline" disabled={deleteBusy} onClick={() => setDeleteOpen(false)} className="h-10 rounded-xl">
              Cancel
            </Button>
            <Button type="button" variant="destructive" disabled={deleteBusy} onClick={confirmDelete} className="h-10 rounded-xl bg-rose-600 text-white hover:bg-rose-700">
              {deleteBusy && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
              {deleteBusy ? 'Deleting...' : 'Delete review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
