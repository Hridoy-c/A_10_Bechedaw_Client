import Link from 'next/link'
import { ArrowUpRight, Tag } from 'lucide-react'

import type { HomeCategory } from '@/lib/api/home'

import { SECTION, SectionHeader } from './home-ui'

export default function CategoryShelvesSection({ categories }: { categories: HomeCategory[] }) {
  const shown = [...categories].sort((a, b) => b.listingCount - a.listingCount).slice(0, 6)
  if (shown.length === 0) return null

  return (
    <section
      aria-labelledby="home-shelves-heading"
      className="border-y border-ink-100 bg-ink-50/70 py-14 sm:py-20"
    >
      <div className={SECTION}>
        <SectionHeader
          id="home-shelves-heading"
          eyebrow="Categories"
          title="Shop by category"
          text="Jump straight into what people are buying and selling right now."
          href="/categories"
          cta="All categories"
        />

        <div className="mt-9 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-6">
          {shown.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-2xl bg-primary-900 ring-1 ring-ink-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-900/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {category.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={category.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-primary-700 to-primary-900 text-white/25">
                  <Tag className="h-16 w-16" strokeWidth={1.3} aria-hidden="true" />
                </span>
              )}
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-ink-900/85 via-ink-900/20 to-transparent"
              />

              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-800 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 motion-reduce:transition-none">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>

              <span className="relative p-4">
                <span className="block text-sm font-bold leading-tight text-white sm:text-base">
                  {category.name}
                </span>
                <span className="mt-1 block text-xs font-medium tabular-nums text-primary-100">
                  {category.listingCount} {category.listingCount === 1 ? 'listing' : 'listings'}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}