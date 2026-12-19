'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ArrowRight, Search, Tag } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CATEGORY_META } from '@/components/public/browse-listings/mockListings'
import type { Category } from '@/lib/categories'

export const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'

function CategoryCard({ category }: { category: Category }) {
  const meta = CATEGORY_META[category.name as keyof typeof CATEGORY_META]
  const Icon = meta?.icon ?? Tag
  const tint = meta?.tint ?? 'bg-primary-50 text-primary-700'

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
    >
      <Card className="h-full gap-0 overflow-hidden rounded-3xl border-ink-100 p-0 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:border-primary-200 group-hover:shadow-xl group-hover:shadow-primary-900/5 motion-reduce:transform-none motion-reduce:transition-none">
        <div className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden ${tint}`}>
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/80 shadow-sm ring-1 ring-ink-100 transition duration-300 group-hover:scale-105 motion-reduce:transform-none">
            <Icon className="h-10 w-10" strokeWidth={1.5} aria-hidden />
          </span>
          {category.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105 motion-reduce:transform-none"
            />
          )}
          {category.approvedCount != null && (
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink-700 shadow-sm backdrop-blur">
              {category.approvedCount} {category.approvedCount === 1 ? 'listing' : 'listings'}
            </span>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col p-5">
          <h2 className="font-heading text-lg font-semibold text-ink-900">{category.name}</h2>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-relaxed text-ink-500">
            {category.description}
          </p>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-100 pt-4 text-sm">
            <span className="text-xs font-medium uppercase tracking-wide text-ink-400">Explore now</span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary-700">
              View category
              <ArrowRight
                className="h-4 w-4 transition group-hover:translate-x-1 motion-reduce:transform-none"
                aria-hidden
              />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState('')

  // নাম আর বর্ণনা, দুটো দিয়েই সার্চ হয়
  const term = query.trim().toLowerCase()
  const shown = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(term) ||
      (category.description ?? '').toLowerCase().includes(term),
  )

  if (!categories.length) {
    return (
      <div className="rounded-3xl border border-dashed border-ink-200 bg-white py-20 text-center text-ink-500 shadow-sm">
        No categories yet. Please check back soon.
      </div>
    )
  }

  const clearSearch = () => {
    setQuery('')
    toast.success('Search cleared', {
      description: 'Showing all categories.',
    })
  }

  return (
    <>
      <div className="relative mb-8 max-w-md">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
        <Input
          type="search"
          aria-label="Search categories"
          placeholder="Search categories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 border-ink-200 bg-white pl-9 shadow-sm focus-visible:border-primary-600 focus-visible:ring-primary-200"
        />
      </div>

      {shown.length ? (
        <div className={GRID}>
          {shown.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white py-16 text-center shadow-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <Search className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-ink-600">No category matches “{query}”.</p>
          <Button variant="outline" className="mt-4" onClick={clearSearch}>
            Clear search
          </Button>
        </div>
      )}
    </>
  )
}