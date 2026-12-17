'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LayoutGrid, List, Loader } from 'lucide-react'

import PageHeader from '@/components/public/browse-listings/PageHeader'
import FilterBar from '@/components/public/browse-listings/FilterBar'
import SkeletonCard from '@/components/public/browse-listings/SkeletonCard'
import EmptyState from '@/components/public/browse-listings/EmptyState'
import ListingCard from '@/components/public/browse-listings/ListingCard'
import Pagination from '@/components/public/browse-listings/Pagination'
import { mockListings } from '@/components/public/browse-listings/mockListings'
// FIX 1: this import was missing, so `mockListings` was undefined.
// Adjust the path to wherever you saved the data file (rename it to .ts for proper types).
const PAGE_SIZE = 8

type View = 'grid' | 'list'
type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'views'
type Listing = (typeof mockListings)[number]

interface Filters {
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

// FIX 3: Date subtraction needs .getTime() in TypeScript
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
  // FIX 2: typed refs (plain useRef(null) infers `null` and breaks .current usage)
  const resultsRef = useRef<HTMLElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Used by the demo "Preview loading state" button
  const simulateLoading = useCallback((ms: number) => {
    if (timer.current) clearTimeout(timer.current)
    setLoading(true)
    timer.current = setTimeout(() => setLoading(false), ms)
  }, [])

  // First load: `loading` already starts as true, so just schedule the end.
  // (Calling setState synchronously inside an effect triggers a React lint error.)
  useEffect(() => {
    timer.current = setTimeout(() => setLoading(false), 700)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setPage(1)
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
    const q = filters.query.trim().toLowerCase()
    const loc = filters.location.trim().toLowerCase()
    const min = filters.minPrice === '' ? null : Number(filters.minPrice)
    const max = filters.maxPrice === '' ? null : Number(filters.maxPrice)

    const list = mockListings.filter((l) => {
      if (q && !`${l.title} ${l.description}`.toLowerCase().includes(q)) return false
      if (filters.category !== 'All Categories' && l.category !== filters.category) return false
      if (filters.condition !== 'All' && l.condition !== filters.condition) return false
      if (min !== null && l.price < min) return false
      if (max !== null && l.price > max) return false
      if (loc && !l.location.toLowerCase().includes(loc)) return false
      return true
    })

    return [...list].sort(sorters[filters.sort])
  }, [filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const goToPage = (p: number) => {
    setPage(p)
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
    <div className="min-h-screen bg-[#F4F7F9] font-['Inter'] text-[#0F1F2E] antialiased">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@500;600;700&display=swap');`}</style>

      <PageHeader />
      <FilterBar filters={filters} setFilter={setFilter} onClear={clearFilters} activeCount={activeCount} />

      <main ref={resultsRef} className="mx-auto max-w-7xl scroll-mt-28 px-4 py-8 sm:px-6 lg:px-8">
        {/* Results meta row */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600" aria-live="polite">
            {loading ? (
              'Loading listings...'
            ) : (
              <>
                Showing <span className="font-semibold text-[#0F1F2E]">{visible.length}</span> of{' '}
                <span className="font-semibold text-[#0F1F2E]">{filtered.length}</span> listings
              </>
            )}
          </p>

          <div className="flex items-center gap-3">
            {/* Demo only: remove in production */}
            <button
              type="button"
              onClick={() => simulateLoading(1600)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-white hover:text-[#167D76]"
            >
              <Loader className="h-3.5 w-3.5" />
              Preview loading state
            </button>

            <div
              className="hidden items-center rounded-lg border border-slate-200 bg-white p-1 sm:flex"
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
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                    view === id ? 'bg-[#167D76] text-white' : 'text-slate-500 hover:text-[#167D76]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <div className={gridClass}>
            {Array.from({ length: 8 }, (_, i) => (
              <SkeletonCard key={i} view={view} />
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
            <Pagination page={current} totalPages={totalPages} onChange={goToPage} />
          </>
        )}
      </main>

    </div>
  )
}