'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, SearchIcon, StarIcon } from 'lucide-react'

import { RatingDistribution } from '@/components/dashboard/reviews/distribution'
import { ReviewCard } from '@/components/dashboard/reviews/review-card'
import { ReviewsEmpty, ReviewsError, ReviewsLoading, ReviewsPagination } from '@/components/dashboard/reviews/states'
import { Stars } from '@/components/dashboard/reviews/stars'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getSellerReviews, type Review, type ReviewSort, type SellerReviewProduct } from '@/lib/api/reviews'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

const selectClass =
  'h-10 rounded-xl border border-ink-200 bg-ink-50/70 px-3 text-sm text-ink-800 focus-visible:border-primary-700'

export default function CustomerReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState({ totalReviews: 0, averageRating: 0 })
  const [distribution, setDistribution] = useState<Record<1 | 2 | 3 | 4 | 5, number>>({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })
  const [products, setProducts] = useState<SellerReviewProduct[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [rating, setRating] = useState('')
  const [productId, setProductId] = useState('')
  const [sort, setSort] = useState<ReviewSort>('newest')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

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
      getSellerReviews({
        page,
        search,
        rating: rating ? Number(rating) : '',
        productId,
        sort,
        from,
        to,
      })
        .then((res) => {
          if (cancelled) return
          setReviews(res.data)
          setStats(res.stats)
          setDistribution(res.distribution)
          setProducts(res.products)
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
  }, [page, search, rating, productId, sort, from, to, reloadKey])

  const hasFilters = Boolean(search || rating || productId || from || to || sort !== 'newest')
  const resetFilters = () => {
    setSearchInput('')
    setSearch('')
    setRating('')
    setProductId('')
    setFrom('')
    setTo('')
    setSort('newest')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-secondary-700">Seller feedback</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">Customer Reviews</h1>
        <p className="mt-1 text-sm text-ink-500">
          See what buyers are saying about your listings. Reviews are read-only.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-ink-500">Total reviews</p>
            <p className="mt-1.5 font-heading text-2xl font-bold tabular-nums text-ink-900">{stats.totalReviews}</p>
          </div>
          <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-ink-500">Average rating</p>
            <div className="mt-1.5 flex items-center gap-2">
              <p className="font-heading text-2xl font-bold tabular-nums text-ink-900">{stats.averageRating.toFixed(1)}</p>
              <Stars value={stats.averageRating} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
          <p className="mb-3 text-xs font-semibold text-ink-700">Rating breakdown</p>
          <RatingDistribution distribution={distribution} total={stats.totalReviews} />
        </div>
      </div>

      {products.length > 0 && (
        <section className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5">
          <h2 className="text-sm font-semibold text-ink-900">Product-wise reviews</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  setProductId((current) => (current === product.id ? '' : product.id))
                  setPage(1)
                }}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                  productId === product.id
                    ? 'border-primary-700 bg-primary-50'
                    : 'border-ink-100 bg-ink-50/60 hover:border-primary-200'
                }`}
              >
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink-900">{product.title}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-ink-600">
                  <StarIcon className="h-3.5 w-3.5 fill-secondary-400 text-secondary-400" aria-hidden />
                  {product.averageRating.toFixed(1)} ({product.reviewCount})
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="space-y-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search buyer, product, or comment"
              aria-label="Search reviews"
              className="h-10 rounded-xl border-ink-200 bg-ink-50/70 pl-9 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex">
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
            <label className="relative">
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value)
                  setPage(1)
                }}
                aria-label="Filter by product"
                className={`${selectClass} w-full appearance-none pr-8`}
              >
                <option value="">All products</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>{product.title}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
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
            <label>
              <span className="sr-only">From date</span>
              <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1) }} aria-label="Reviews from date" className={selectClass} />
            </label>
            <label>
              <span className="sr-only">To date</span>
              <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1) }} aria-label="Reviews to date" className={selectClass} />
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
        <ReviewsLoading />
      ) : loadError ? (
        <ReviewsError message={loadError} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : reviews.length === 0 ? (
        <ReviewsEmpty
          title={hasFilters ? 'No reviews match these filters' : 'No customer reviews yet'}
          description={hasFilters ? 'Try clearing a filter or changing your search.' : 'Feedback from buyers will appear here after they review your listings.'}
        />
      ) : (
        <>
          <ul className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </ul>
          <ReviewsPagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
