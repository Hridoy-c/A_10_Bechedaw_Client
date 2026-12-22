import Link from 'next/link'
import { ArrowRight, PackageSearch } from 'lucide-react'

import { CATEGORY_META } from '@/components/public/browse-listings/listing-options'
import { cn } from '@/lib/utils'

import { CONDITION_STYLES, formatPrice } from './format'
import type { RelatedListing } from './types'

export default function RelatedListings({ items, category }: { items: RelatedListing[]; category: string }) {
  return (
    <section aria-labelledby="related-heading">
      <h2 id="related-heading" className="font-heading text-xl font-semibold text-ink-900">
        Similar in {category || 'this category'}
      </h2>

      {items.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-10 text-center">
          <PackageSearch className="h-8 w-8 text-ink-400" aria-hidden />
          <p className="mt-3 font-semibold text-ink-900">No similar products right now</p>
          <p className="mt-1 text-sm text-ink-500">Check back soon or browse all listings.</p>
          <Link
            href="/browse-listings"
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white hover:bg-primary-900"
          >
            Browse listings
          </Link>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const meta = CATEGORY_META[item.category as keyof typeof CATEGORY_META]
            const Icon = meta?.icon

            return (
              <li key={item.id}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
                  <div
                    className={cn(
                      'relative flex aspect-[4/3] items-center justify-center overflow-hidden',
                      meta?.tint ?? 'bg-primary-50 text-primary-700',
                    )}
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/85 ring-1 ring-ink-100">
                        {Icon ? <Icon className="h-7 w-7" strokeWidth={1.6} aria-hidden /> : null}
                      </span>
                    )}
                    <span
                      className={cn(
                        'absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm',
                        CONDITION_STYLES[item.condition] ?? 'bg-ink-700 text-white',
                      )}
                    >
                      {item.condition}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <h3 className="line-clamp-2 font-heading text-sm font-semibold leading-snug text-ink-900">
                      {item.title}
                    </h3>
                    <p className="font-heading text-base font-bold text-primary-900">{formatPrice(item.price)}</p>
                    <Link
                      href={`/browse-listings/${item.id}`}
                      className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-primary-700 hover:text-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                    >
                      View details
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}