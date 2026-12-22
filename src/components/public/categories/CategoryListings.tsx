'use client'

import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'

import ListingCard from '@/components/public/browse-listings/ListingCard'
import { SORT_OPTIONS } from '@/components/public/browse-listings/listing-options'
import type { Listing } from '@/components/public/browse-listings/types'
import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { getPublicListings, toBrowseListing } from '@/lib/api/public-listings'

export default function CategoryListings({ slug, initial }: { slug: string; initial: Listing[] }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [listings, setListings] = useState<Listing[]>(initial)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = useDebouncedValue(query)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      // কোনো ফিল্টার না থাকলে সার্ভারের দেওয়া লিস্টই দেখাও
      if (!search.trim() && sort === 'newest') {
        setListings(initial)
        setError(null)
        return
      }

      setLoading(true)
      setError(null)
      getPublicListings({ category: slug, search, sort, limit: 100 })
        .then((result) => {
          if (!cancelled) setListings(result.data.map(toBrowseListing))
        })
        .catch((e: unknown) => {
          if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load listings.')
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [slug, search, sort, initial])

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Search in this category"
            placeholder="Search in this category..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 border-ink-200 bg-white pl-9 shadow-sm"
          />
        </div>
        <select
          aria-label="Sort listings"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-11 rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-900 shadow-sm"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <p className="py-20 text-center text-rose-600">{error}</p>
      ) : listings.length ? (
        <div
          className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
            loading ? 'opacity-60 transition-opacity' : ''
          }`}
        >
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-slate-500">
          {query.trim() ? `No listings match “${query.trim()}”.` : 'No approved products in this category yet.'}
        </p>
      )}
    </>
  )
}