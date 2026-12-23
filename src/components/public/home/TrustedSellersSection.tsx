import Link from 'next/link'
import { ArrowRight, BadgeCheck, MapPin, Star } from 'lucide-react'

import { initials } from '@/components/public/listing-details/format'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { HomeSeller } from '@/lib/api/home'

import { SECTION, SectionHeader } from './home-ui'

export default function TrustedSellersSection({ sellers }: { sellers: HomeSeller[] }) {
  if (sellers.length === 0) return null

  return (
    <section aria-labelledby="trusted-sellers-heading" className="bg-white py-14 sm:py-20">
      <div className={SECTION}>
        <SectionHeader
          id="trusted-sellers-heading"
          eyebrow="Community"
          title="Verified sellers you can rely on"
          text="Approved sellers with active listings, ranked by buyer reviews."
          href="/become-seller"
          cta="Apply as a seller"
        />

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {sellers.map((seller) => (
            <article
              key={seller.id}
              className="flex flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-900/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <Avatar className="h-14 w-14 border border-ink-100">
                    {seller.image && <AvatarImage src={seller.image} alt={seller.name} />}
                    <AvatarFallback className="bg-primary-50 text-base font-bold text-primary-900">
                      {initials(seller.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-1.5 text-base font-bold text-ink-900">
                      <span className="truncate">{seller.name}</span>
                      <BadgeCheck
                        className="h-4 w-4 shrink-0 text-primary-700"
                        aria-label="Verified seller"
                      />
                    </h3>
                    {seller.city && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {seller.city}
                      </p>
                    )}
                  </div>
                </div>

                {seller.rating !== null && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary-50 px-2.5 py-1 text-xs font-bold tabular-nums text-ink-900 ring-1 ring-secondary-200">
                    <Star className="h-3.5 w-3.5 fill-secondary-400 text-secondary-500" aria-hidden="true" />
                    {seller.rating.toFixed(1)}
                  </span>
                )}
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-ink-50 p-4 text-xs">
                <div className="min-w-0">
                  <dt className="text-ink-500">Focus</dt>
                  <dd className="mt-0.5 truncate font-semibold text-ink-900">
                    {seller.specialty || 'Various'}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500">Activity</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-ink-900">
                    {seller.activeListings} {seller.activeListings === 1 ? 'listing' : 'listings'}
                    {seller.reviewCount > 0 && ` · ${seller.reviewCount} ${seller.reviewCount === 1 ? 'review' : 'reviews'}`}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/browse-listings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
          >
            Shop from verified sellers
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}