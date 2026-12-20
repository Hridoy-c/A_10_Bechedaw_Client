import Link from 'next/link'
import { ArrowRight, Eye, Flame, MapPin, Wallet } from 'lucide-react'

import { formatPrice } from '@/components/public/listing-details/format'
import type { HomeData } from '@/lib/api/home'

import { ConditionBadge, ListingImage, SECTION, SectionHeader } from './home-ui'

export default function CuratedCollectionsSection({
  popular,
  budget,
}: {
  popular: HomeData['popular']
  budget: HomeData['budget']
}) {
  const picks = [
    { href: '/browse-listings?maxPrice=5000', title: 'Under ৳5,000', text: 'Everyday finds and small upgrades', count: budget.under5k },
    { href: '/browse-listings?maxPrice=20000', title: 'Under ৳20,000', text: 'Great value on bigger items', count: budget.under20k },
    { href: '/browse-listings?maxPrice=50000', title: 'Under ৳50,000', text: 'Phones, laptops and furniture', count: budget.under50k },
  ]

  if (!popular && picks.every((p) => p.count === 0)) return null

  return (
    <section
      aria-labelledby="curated-finds-heading"
      className="border-y border-ink-100 bg-ink-50/70 py-14 sm:py-20"
    >
      <div className={SECTION}>
        <SectionHeader
          id="curated-finds-heading"
          eyebrow="Smart shopping"
          title="What people are looking at"
          text="Our most viewed listing right now, plus quick shortcuts by budget."
          href="/browse-listings"
          cta="Explore all listings"
        />

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {popular && (
            <Link
              href={`/browse-listings/${popular.id}`}
              className="group grid overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-sm transition-all hover:border-primary-300 hover:shadow-xl hover:shadow-primary-900/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:grid-cols-2 lg:col-span-7"
            >
              <div className="relative aspect-4/3 w-full bg-ink-100 sm:aspect-auto sm:min-h-72">
                <ListingImage
                  src={popular.image}
                  alt={popular.title}
                  className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                />
                <ConditionBadge value={popular.condition} className="absolute left-3 top-3" />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-50 px-3 py-1 text-xs font-bold text-secondary-700 ring-1 ring-secondary-200">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    Most viewed
                  </span>
                  {popular.category && (
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary-700">
                      {popular.category}
                    </p>
                  )}
                  <h3 className="mt-1 text-xl font-extrabold leading-snug tracking-tight text-ink-900 group-hover:text-primary-800 sm:text-2xl">
                    {popular.title}
                  </h3>
                  <p className="mt-3 font-heading text-3xl font-extrabold tabular-nums text-primary-900">
                    {formatPrice(popular.price)}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-ink-100 pt-4 text-sm text-ink-600">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-800">
                    <MapPin className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    {popular.location || 'Bangladesh'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    {popular.views.toLocaleString('en-BD')} views
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className={popular ? 'flex flex-col gap-4 lg:col-span-5' : 'grid gap-4 sm:grid-cols-3 lg:col-span-12'}>
            {picks.map((pick) => (
              <Link
                key={pick.title}
                href={pick.href}
                className="group flex flex-1 items-center gap-4 rounded-2xl border border-ink-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-900/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-colors group-hover:bg-primary-700 group-hover:text-white">
                  <Wallet className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold text-ink-900">{pick.title}</span>
                  <span className="mt-0.5 block text-sm text-ink-600">{pick.text}</span>
                  <span className="mt-1.5 block text-xs font-semibold tabular-nums text-primary-700">
                    {pick.count} {pick.count === 1 ? 'listing' : 'listings'}
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-700 motion-reduce:transform-none"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}