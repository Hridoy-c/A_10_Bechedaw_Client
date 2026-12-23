import Link from 'next/link'
import { ArrowRight, BadgeCheck, CheckCircle2, Lock, ShieldCheck, Star } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import type { HomeData } from '@/lib/api/home'
import { cn } from '@/lib/utils'

import { HeroRevealItem, HeroStaggerGroup } from './HeroMotion'
import HeroSearch from './HeroSearch'
import HeroVisualShowcase from './HeroVisualShowcase'
import { compact } from './home-ui'

const TRUST_PILLARS = [
  {
    title: 'Verified sellers',
    description: 'Every seller account is reviewed before it can publish.',
    icon: ShieldCheck,
  },
  {
    title: 'Approved listings',
    description: 'Each item is checked by our team before it goes live.',
    icon: CheckCircle2,
  },
  {
    title: 'Protected checkout',
    description: 'Card payments are handled by Stripe, never stored by us.',
    icon: Lock,
  },
  {
    title: 'Order-backed reviews',
    description: 'Ratings come only from real, delivered orders.',
    icon: Star,
  },
] as const

export default function Hero({ data }: { data: HomeData }) {
  const popular = [...data.categories]
    .filter((c) => c.listingCount > 0)
    .sort((a, b) => b.listingCount - a.listingCount)
    .slice(0, 5)

  const stats = [
    { label: 'Live listings', value: data.stats.listings },
    { label: 'Categories', value: data.stats.categories },
    { label: 'Verified sellers', value: data.stats.sellers },
    { label: 'Items delivered', value: data.stats.delivered },
  ]

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_0%,var(--color-primary-100),transparent),radial-gradient(40%_40%_at_0%_30%,var(--color-secondary-100),transparent)] opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-40 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="container-x relative pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <HeroStaggerGroup>
              <HeroRevealItem>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary-800 shadow-sm backdrop-blur sm:text-sm">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                  Bangladesh&apos;s verified second-hand marketplace
                </div>
              </HeroRevealItem>

              <HeroRevealItem>
                <h1
                  id="hero-heading"
                  className="mt-5 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-ink-900 sm:text-5xl lg:text-[3.5rem]"
                >
                  Buy and sell pre-owned goods with{' '}
                  <span className="bg-linear-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                    people you can trust.
                  </span>
                </h1>
              </HeroRevealItem>

              <HeroRevealItem>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
                  Find quality second-hand electronics, furniture, bikes and everyday essentials from
                  reviewed sellers, with clear condition details and secure online payment.
                </p>
              </HeroRevealItem>

              <HeroRevealItem className="mt-8">
                <HeroSearch />
              </HeroRevealItem>

              {popular.length > 0 && (
                <HeroRevealItem className="mt-5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-ink-500">Popular:</span>
                  {popular.map((category) => (
                    <Link
                      key={category.id}
                      href={`/categories/${category.slug}`}
                      className="rounded-full border border-ink-200 bg-white px-3 py-1 font-medium text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                    >
                      {category.name}
                    </Link>
                  ))}
                </HeroRevealItem>
              )}

              <HeroRevealItem className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/browse-listings"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'lg' }),
                    'h-12 rounded-xl bg-primary-700 px-7 text-sm font-semibold text-white shadow-lg shadow-primary-900/15 hover:bg-primary-800',
                  )}
                >
                  Explore listings
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/become-seller"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'h-12 rounded-xl border-ink-200 bg-white px-7 text-sm font-semibold text-ink-900 hover:border-primary-600 hover:text-primary-800',
                  )}
                >
                  Start selling
                </Link>
              </HeroRevealItem>
            </HeroStaggerGroup>
          </div>

          <div className="lg:col-span-6">
            <HeroVisualShowcase items={data.featured.slice(0, 3)} />
          </div>
        </div>

        {/* Live marketplace numbers */}
        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 shadow-sm lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white px-5 py-5 text-center sm:py-6">
              <dd className="font-heading text-2xl font-extrabold tabular-nums text-ink-900 sm:text-3xl">
                {compact(stat.value)}
              </dd>
              <dt className="mt-1 text-xs font-medium uppercase tracking-wide text-ink-500">{stat.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {TRUST_PILLARS.map(({ title, description, icon: Icon }) => (
            <div key={title} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-primary-700">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-ink-900">{title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}