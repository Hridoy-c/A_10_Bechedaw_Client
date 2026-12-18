'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react'

import PageHeader from '@/components/public/browse-listings/PageHeader'
import FilterBar from '@/components/public/browse-listings/FilterBar'
import SkeletonCard from '@/components/public/browse-listings/SkeletonCard'
import EmptyState from '@/components/public/browse-listings/EmptyState'
import ListingCard from '@/components/public/browse-listings/ListingCard'
import Pagination from '@/components/public/browse-listings/Pagination'
import { mockListings } from '@/components/public/browse-listings/mockListings'
import type { Listing } from '@/components/public/browse-listings/types'

const PAGE_SIZE = 8

type View = 'grid' | 'list'
type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'views'

type Filters = {
  query: string
  category: string
  condition: string
  minPrice: string
  maxPrice: string
  location: string
  sort: SortKey
}

const DEFAULT_FILTERS: Filters = {
  query: '',
  category: 'All Categories',
  condition: 'All',
  minPrice: '',
  maxPrice: '',
  location: '',
  sort: 'newest',
}

const sorters: Record<SortKey, (a: Listing, b: Listing) => number> = {
  newest: (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime(),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  views: (a, b) => b.views - a.views,
}

export default function BrowseListings() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [view, setView] = useState<View>('grid')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const resultsRef = useRef<HTMLElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    timer.current = setTimeout(() => setLoading(false), 700)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setPage(1)
    toast.success('Filters cleared', {
      description: 'Showing all available listings.',
    })
  }

  const activeCount = [
    filters.query,
    filters.category !== DEFAULT_FILTERS.category,
    filters.condition !== DEFAULT_FILTERS.condition,
    filters.minPrice,
    filters.maxPrice,
    filters.location,
  ].filter(Boolean).length

  const filtered = useMemo(() => {
    const query = filters.query.trim().toLowerCase()
    const location = filters.location.trim().toLowerCase()
    const min = filters.minPrice === '' ? null : Number(filters.minPrice)
    const max = filters.maxPrice === '' ? null : Number(filters.maxPrice)

    const list = mockListings.filter((listing) => {
      if (query && !`${listing.title} ${listing.description}`.toLowerCase().includes(query)) return false
      if (filters.category !== 'All Categories' && listing.category !== filters.category) return false
      if (filters.condition !== 'All' && listing.condition !== filters.condition) return false
      if (min !== null && listing.price < min) return false
      if (max !== null && listing.price > max) return false
      if (location && !listing.location.toLowerCase().includes(location)) return false
      return true
    })

    return [...list].sort(sorters[filters.sort])
  }, [filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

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

  return (
    <div className="min-h-screen bg-ink-50 text-ink-900 antialiased">
      <PageHeader />
      <FilterBar
        filters={filters}
        setFilter={setFilter}
        onClear={clearFilters}
        activeCount={activeCount}
      />

      <main ref={resultsRef} className="container-x scroll-mt-32 py-8">
        <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-ink-100 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-ink-500" aria-live="polite">
              {loading ? (
                'Loading listings...'
              ) : (
                <>
                  Showing{' '}
                  <span className="font-semibold text-ink-900">{visible.length}</span> of{' '}
                  <span className="font-semibold text-ink-900">{filtered.length}</span> listings
                </>
              )}
            </p>
            {activeCount > 0 && !loading && (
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

        {loading ? (
          <div className={gridClass}>
            {Array.from({ length: 8 }, (_, index) => (
              <SkeletonCard key={index} view={view} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState onClear={clearFilters} />
        ) : (
          <>
            <div className={gridClass}>
              {visible.map((listing) => (
                <ListingCard key={listing.id} listing={listing} view={view} />
              ))}
            </div>
            <Pagination page={currentPage} totalPages={totalPages} onChange={goToPage} />
          </>
        )}
      </main>
    </div>
  )
}
