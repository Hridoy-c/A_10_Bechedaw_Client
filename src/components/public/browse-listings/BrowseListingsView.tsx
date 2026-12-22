'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlert, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react'

import PageHeader from '@/components/public/browse-listings/PageHeader'
import FilterBar from '@/components/public/browse-listings/FilterBar'
import SkeletonCard from '@/components/public/browse-listings/SkeletonCard'
import EmptyState from '@/components/public/browse-listings/EmptyState'
import ListingCard from '@/components/public/browse-listings/ListingCard'
import Pagination from '@/components/public/browse-listings/Pagination'
import type { Filters, Listing } from '@/components/public/browse-listings/types'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useWishlist } from '@/hooks/use-wishlist'
import { getActiveCategories } from '@/lib/api/categories'
import {
  getPublicListingStats,
  getPublicListings,
  toBrowseListing,
  type PublicListingStats,
} from '@/lib/api/public-listings'

const PAGE_SIZE = 12
const SORTS = ['newest', 'price-asc', 'price-desc', 'views']

type View = 'grid' | 'list'
type CategoryOption = { slug: string; name: string }

const DEFAULT_FILTERS: Filters = {
  query: '',
  category: '', // category slug, '' = all
  condition: '', // new | like-new | used | refurbished, '' = all
  minPrice: '',
  maxPrice: '',
  location: '',
  sort: 'newest',
}

function readFilters(params: URLSearchParams): Filters {
  const sort = params.get('sort') ?? ''
  return {
    query: params.get('search') ?? '',
    category: params.get('category') ?? '',
    condition: params.get('condition') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    location: params.get('location') ?? '',
    sort: SORTS.includes(sort) ? sort : 'newest',
  }
}

function buildQuery(filters: Filters, page: number) {
  const params = new URLSearchParams()
  if (filters.query.trim()) params.set('search', filters.query.trim())
  if (filters.category) params.set('category', filters.category)
  if (filters.condition) params.set('condition', filters.condition)
  if (filters.minPrice) params.set('minPrice', filters.minPrice)
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
  if (filters.location.trim()) params.set('location', filters.location.trim())
  if (filters.sort !== 'newest') params.set('sort', filters.sort)
  if (page > 1) params.set('page', String(page))
  return params.toString()
}

const countActive = (f: Filters) =>
  [f.query.trim(), f.category, f.condition, f.minPrice, f.maxPrice, f.location.trim()].filter(Boolean).length

export default function BrowseListingsView() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [filters, setFilters] = useState<Filters>(() => readFilters(searchParams))
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get('page')) || 1))
  const [view, setView] = useState<View>('grid')

  const [listings, setListings] = useState<Listing[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [stats, setStats] = useState<PublicListingStats | null>(null)
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const resultsRef = useRef<HTMLElement>(null)
  const { isSaved, toggle } = useWishlist()

  // টাইপ করার সময় প্রতি কীস্ট্রোকে API call না করে একটু থেমে করে
  const debounced = useDebouncedValue(filters)

  // ক্যাটাগরির ড্রপডাউন + হেডারের রিয়েল ডাটাবেজ কাউন্ট
  useEffect(() => {
    let cancelled = false
    Promise.allSettled([getActiveCategories(), getPublicListingStats()]).then(
      ([categoryResult, statsResult]) => {
        if (cancelled) return
        if (categoryResult.status === 'fulfilled') {
          setCategories(
            categoryResult.value.data.map(({ slug, name }) => ({ slug, name })),
          )
        }
        if (statsResult.status === 'fulfilled') {
          setStats(statsResult.value)
        }
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  // ফিল্টার বদলালে URL আপডেট (শেয়ার/রিফ্রেশ/back বাটনে কাজ করবে)
  useEffect(() => {
    const qs = buildQuery(debounced, page)
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [debounced, page, pathname, router])

  // সার্ভার থেকে লিস্টিং আনা
  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getPublicListings({
        search: debounced.query,
        category: debounced.category,
        condition: debounced.condition,
        minPrice: debounced.minPrice,
        maxPrice: debounced.maxPrice,
        location: debounced.location,
        sort: debounced.sort,
        page,
        limit: PAGE_SIZE,
      })
        .then((result) => {
          if (cancelled) return
          // URL এ বড় page নম্বর থাকলে শেষ পেজে নিয়ে যাও
          if (result.data.length === 0 && result.total > 0 && page > result.totalPages) {
            setPage(result.totalPages)
            return
          }
          setListings(result.data.map(toBrowseListing))
          setTotal(result.total)
          setTotalPages(result.totalPages)
        })
        .catch((e: unknown) => {
          if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Could not load listings.')
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [debounced, page, reloadKey])

  const setFilter = (key: keyof Filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setPage(1)
    toast.success('Filters cleared', { description: 'Showing all available listings.' })
  }

  const activeCount = countActive(filters)

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const gridClass =
    view === 'list'
      ? 'grid grid-cols-1 gap-5'
      : 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

  const viewOptions = [
    { id: 'grid', icon: LayoutGrid, label: 'Grid view' },
    { id: 'list', icon: List, label: 'List view' },
  ] as const

  const firstShown = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastShown = (page - 1) * PAGE_SIZE + listings.length
  const firstLoad = loading && listings.length === 0

  return (
    <div className="min-h-screen bg-ink-50 text-ink-900 antialiased">
      <PageHeader
        listingCount={loadError ? null : (stats?.listings ?? null)}
        categoryCount={
          loadError ? null : (stats?.categories ?? (categories.length || null))
        }
      />
      <FilterBar
        filters={filters}
        setFilter={setFilter}
        onClear={clearFilters}
        activeCount={activeCount}
        categories={categories}
      />

      <main ref={resultsRef} className="container-x scroll-mt-32 py-8">
        <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-ink-100 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-ink-500" aria-live="polite">
              {firstLoad ? (
                'Loading listings...'
              ) : loadError ? (
                'Listings unavailable'
              ) : (
                <>
                  Showing{' '}
                  <span className="font-semibold text-ink-900">
                    {firstShown}–{lastShown}
                  </span>{' '}
                  of <span className="font-semibold text-ink-900">{total}</span> listings
                </>
              )}
            </p>
            {activeCount > 0 && !firstLoad && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-primary-700 transition hover:text-primary-800"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                Clear {activeCount} active {activeCount === 1 ? 'filter' : 'filters'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-ink-500 sm:inline-flex">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
              View
            </span>
            <div
              className="flex items-center rounded-xl border border-ink-200 bg-ink-50 p-1"
              role="group"
              aria-label="View mode"
            >
              {viewOptions.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  aria-pressed={view === id}
                  aria-label={label}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                    view === id
                      ? 'bg-primary-700 text-white shadow-sm'
                      : 'text-ink-500 hover:bg-white hover:text-primary-700'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </button>
              ))}
            </div>
          </div>
        </div>

        {loadError ? (
          <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
            <CircleAlert className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
            <h2 className="mt-3 text-lg font-semibold text-ink-900">Couldn&apos;t load listings</h2>
            <p className="mt-1 text-sm text-ink-500">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white hover:bg-primary-800"
            >
              Try again
            </button>
          </div>
        ) : firstLoad ? (
          <div className={gridClass}>
            {Array.from({ length: 8 }, (_, index) => (
              <SkeletonCard key={index} view={view} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <EmptyState onClear={clearFilters} />
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <div className={gridClass}>
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  view={view}
                  saved={isSaved(String(listing.id))}
                  onToggleSaved={() => toggle(String(listing.id), listing.title)}
                />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
          </div>
        )}
      </main>
    </div>
  )
}