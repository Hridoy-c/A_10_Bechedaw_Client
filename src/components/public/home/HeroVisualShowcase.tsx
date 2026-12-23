'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, MapPin, PackageOpen, ShieldCheck } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

import { ConditionBadge, ListingImage, PriceTag } from '@/components/public/home/home-ui'
import type { HomeListing } from '@/lib/api/home'
import { cn } from '@/lib/utils'

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const ROTATE_MS = 5000

export default function HeroVisualShowcase({ items }: { items: HomeListing[] }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || items.length < 2) return
    const timer = setInterval(() => setActive((i) => (i + 1) % items.length), ROTATE_MS)
    return () => clearInterval(timer)
  }, [paused, items.length])

  if (items.length === 0) {
    return (
      <div className="flex aspect-4/3 flex-col items-center justify-center rounded-3xl border border-dashed border-ink-200 bg-white/70 p-8 text-center shadow-sm backdrop-blur sm:aspect-16/11">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
          <PackageOpen className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 font-heading text-lg font-bold text-ink-900">New listings are on the way</p>
        <p className="mt-1 max-w-xs text-sm text-ink-600">
          Be the first to list something and reach buyers across Bangladesh.
        </p>
        <Link href="/become-seller" className="btn-primary mt-5">
          Start selling
        </Link>
      </div>
    )
  }

  const item = items[active] ?? items[0]

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-3 -z-10 rounded-[2rem] bg-linear-to-br from-primary-200/60 via-transparent to-secondary-200/60 blur-2xl"
        />

        <div className="overflow-hidden rounded-3xl border border-white bg-white p-2 shadow-xl shadow-primary-900/10 ring-1 ring-ink-100">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-ink-100 sm:aspect-16/11">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <ListingImage src={item.image} alt={item.title} className="h-full w-full" />
              </motion.div>
            </AnimatePresence>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-ink-900/90 via-ink-900/40 to-transparent"
            />

            <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
              <ConditionBadge value={item.condition} className="bg-white/95 text-ink-900 ring-1 ring-ink-200/70" />
              {item.isFeatured && (
                <span className="rounded-full bg-secondary-400 px-2.5 py-1 text-xs font-bold text-ink-900 shadow-sm">
                  Featured
                </span>
              )}
            </div>

            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <PriceTag value={item.price} className="inline-block" />
                <p className="mt-2 truncate text-lg font-bold text-white">{item.title}</p>
                {item.location && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-100">
                    <MapPin className="h-3.5 w-3.5 text-secondary-300" aria-hidden="true" />
                    {item.location}
                  </p>
                )}
              </div>

              <Link
                href={`/browse-listings/${item.id}`}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-ink-900 shadow-sm transition-colors hover:bg-primary-50 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
              >
                View item
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {items.length > 1 && (
            <div role="tablist" aria-label="Featured listings" className="mt-2 grid grid-cols-3 gap-2">
              {items.map((thumb, index) => {
                const selected = index === active
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActive(index)}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700',
                      selected
                        ? 'border-primary-600 bg-primary-50/60'
                        : 'border-transparent hover:border-ink-200 hover:bg-ink-50',
                    )}
                  >
                    <ListingImage
                      src={thumb.image}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-lg sm:h-11 sm:w-11"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-ink-900">
                        {thumb.category || 'Listing'}
                      </span>
                      <span className="block truncate text-xs font-extrabold tabular-nums text-primary-700">
                        ৳ {thumb.price.toLocaleString('en-BD')}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-primary-900 px-4 py-3 text-xs font-medium text-primary-100 shadow-lg shadow-primary-900/20 sm:text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0 text-secondary-300" aria-hidden="true" />
          Every seller is reviewed and every listing approved before it goes live
        </div>
      </motion.div>
    </MotionConfig>
  )
}