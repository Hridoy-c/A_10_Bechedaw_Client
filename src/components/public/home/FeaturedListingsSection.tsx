'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BadgeCheck, Clock, MapPin, PackageOpen } from 'lucide-react'

import { formatPrice } from '@/components/public/listing-details/format'
import type { HomeListing } from '@/lib/api/home'
import { cn } from '@/lib/utils'

import { ConditionBadge, ListingImage, SECTION, SectionHeader, postedLabel } from './home-ui'

const ALL = 'All'
const MAX_TABS = 5

export default function FeaturedListingsSection({ listings }: { listings: HomeListing[] }) {
  const [active, setActive] = useState<string>(ALL)

  // Tabs come from the categories of the listings actually shown.
  const tabs = useMemo(() => {
    const counts = new Map<string, number>()
    for (const l of listings) if (l.category) counts.set(l.category, (counts.get(l.category) ?? 0) + 1)
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_TABS).map(([name]) => name)
    return [ALL, ...top]
  }, [listings])

  const visible = active === ALL ? listings : listings.filter((l) => l.category === active)

  return (
    <section
      aria-labelledby="recent-listings-heading"
      className="bg-white py-14 sm:py-20"
    >
      <div className={SECTION}>
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <SectionHeader
            id="recent-listings-heading"
            eyebrow="Just listed"
            title="Fresh from our sellers"
            text="The newest approved listings, with condition, location and price up front."
          />

          {listings.length > 0 && tabs.length > 2 && (
            <div role="group" aria-label="Filter recent listings" className="flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const selected = active === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActive(tab)}
                    className={cn(
                      'min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:text-sm',
                      selected
                        ? 'border-primary-700 bg-primary-700 text-white shadow-sm'
                        : 'border-ink-200 bg-white text-ink-700 hover:border-primary-600 hover:text-primary-800',
                    )}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {listings.length === 0 ? (
          <div className="mt-9 flex flex-col items-center rounded-3xl border border-dashed border-ink-200 bg-ink-50/60 px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary-700 shadow-sm ring-1 ring-ink-100">
              <PackageOpen className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-4 font-heading text-lg font-bold text-ink-900">No listings yet</p>
            <p className="mt-1 max-w-sm text-sm text-ink-600">
              Approved listings will appear here as soon as sellers publish them.
            </p>
            <Link href="/become-seller" className="btn-primary mt-5">
              Become a seller
            </Link>
          </div>
        ) : (
          <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((item) => (
              <Link
                key={item.id}
                href={`/browse-listings/${item.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-900/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-4/3 w-full overflow-hidden bg-ink-100">
                  <ListingImage
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                  />
                  <ConditionBadge value={item.condition} className="absolute left-3 top-3" />
                  {item.isFeatured && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-secondary-400 px-2.5 py-1 text-xs font-bold text-ink-900 shadow-sm">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  {item.category && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                      {item.category}
                    </p>
                  )}
                  <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-ink-900 group-hover:text-primary-800">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-heading text-xl font-extrabold tabular-nums text-primary-900">
                    {formatPrice(item.price)}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-100 pt-3 text-xs text-ink-500">
                    <span className="inline-flex min-w-0 items-center gap-1 font-medium text-ink-700">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-400" aria-hidden="true" />
                      <span className="truncate">{item.location || 'Bangladesh'}</span>
                    </span>
                    {postedLabel(item) && (
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {postedLabel(item)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            href="/browse-listings"
            className="group inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink-200 bg-white px-6 text-sm font-semibold text-ink-900 shadow-sm transition-colors hover:border-primary-600 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            Browse all listings
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}