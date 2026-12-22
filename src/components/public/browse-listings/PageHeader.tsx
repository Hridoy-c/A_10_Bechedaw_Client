import Link from 'next/link'
import { ChevronRight, Layers3, Sparkles, Tag } from 'lucide-react'

export default function PageHeader({
  listingCount,
  categoryCount,
}: {
  listingCount: number | null
  categoryCount: number | null
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-ink-800 to-primary-900">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-secondary-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-primary-400/10 blur-3xl"
      />
      <Tag
        aria-hidden
        className="pointer-events-none absolute -right-4 top-1/2 h-64 w-64 -translate-y-1/2 -rotate-12 text-primary-300/20 sm:right-10 sm:h-80 sm:w-80"
        strokeWidth={1}
      />

      <div className="container-x relative py-10 sm:py-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-sm text-ink-300">
            <li>
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="h-4 w-4" />
            </li>
            <li aria-current="page" className="font-medium text-secondary-300">
              Browse Listings
            </li>
          </ol>
        </nav>

        <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-300/30 bg-primary-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-100">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Community marketplace
            </span>
            <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Browse Listings
            </h1>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-200">
              Discover quality pre-owned products from trusted sellers near you.
            </p>
          </div>

          <div className="flex gap-3">
            <div className="min-w-28 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="font-heading text-xl font-semibold text-white">
                {listingCount === null ? '—' : listingCount.toLocaleString('en-US')}
              </p>
              <p className="mt-0.5 text-xs text-ink-300">Live listings</p>
            </div>
            <div className="min-w-28 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="font-heading text-xl font-semibold text-white">
                {categoryCount === null ? '—' : categoryCount.toLocaleString('en-US')}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-300">
                <Layers3 className="h-3 w-3" aria-hidden />
                Categories
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
