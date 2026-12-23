import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { SECTION } from './home-ui'

export default function SellerBannerSection() {
  return (
    <section aria-labelledby="home-cta-heading" className="bg-white pb-16 sm:pb-24">
      <div className={SECTION}>
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-800 via-primary-900 to-ink-900 p-8 text-white shadow-2xl shadow-primary-900/20 sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:22px_22px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-secondary-400/25 blur-3xl"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2
                id="home-cta-heading"
                className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                Ready to pass something on?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-primary-100/90">
                Create a seller account, publish clean listings and manage your orders from one dashboard.
                Reach buyers who are already looking.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/browse-listings"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'h-12 rounded-xl border-white/30 bg-transparent px-7 text-sm font-semibold text-white hover:bg-white/10 hover:text-white',
                )}
              >
                Explore listings
              </Link>
              <Link
                href="/become-seller"
                className={cn(
                  buttonVariants({ variant: 'default', size: 'lg' }),
                  'h-12 rounded-xl bg-secondary-300 px-7 text-sm font-bold text-ink-900 hover:bg-secondary-200',
                )}
              >
                Start selling
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}