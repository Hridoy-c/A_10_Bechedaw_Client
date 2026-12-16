"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { FEATURED_LISTINGS } from "@/lib/data/listings";
import { cn } from "@/lib/utils";

const HERO_ITEMS = FEATURED_LISTINGS.slice(0, 3);
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function HeroVisualShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = HERO_ITEMS[activeIndex] ?? HERO_ITEMS[0];

  if (!activeItem) return null;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
        className="rounded-2xl border border-ink-200 bg-ink-50/80 p-3.5 sm:p-5"
      >
        {/* Main Photographic Stage */}
        <div className="relative overflow-hidden rounded-xl border border-ink-200 bg-ink-100">
          <div className="relative aspect-4/3 w-full sm:aspect-16/11">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <Image
                  src={activeItem.image}
                  alt={activeItem.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1023px) 100vw, 44vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>

            {/* Scrim for legible bottom metadata */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-ink-900/90 via-ink-900/45 to-transparent"
            />

            {/* Top condition & category badges */}
            <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink-900 shadow-xs ring-1 ring-ink-200/70">
                {activeItem.condition}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-ink-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                <BadgeCheck className="h-3.5 w-3.5 text-secondary-300" aria-hidden="true" />
                <span>{activeItem.sellerName}</span>
              </span>
            </div>

            {/* Bottom editorial caption + signature price flag */}
            <div className="absolute inset-x-3.5 bottom-3.5 flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-block rounded-lg bg-secondary-300 px-3 py-1 text-sm font-extrabold tabular-nums text-ink-900 shadow-xs">
                  {activeItem.priceFormatted}
                </span>
                <p className="mt-2 truncate text-base font-bold text-white sm:text-lg">
                  {activeItem.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-100">
                  <MapPin className="h-3.5 w-3.5 text-secondary-300" aria-hidden="true" />
                  <span>{activeItem.location}</span>
                </p>
              </div>

              <Link
                href={`/browse-listings/${activeItem.id}`}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-ink-900 shadow-xs transition-colors hover:bg-primary-50 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
              >
                <span>View item</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive Item Switcher Thumbnails */}
        <div
          role="tablist"
          aria-label="Featured hero listings"
          className="mt-3 grid grid-cols-3 gap-2.5"
        >
          {HERO_ITEMS.map((item, idx) => {
            const selected = idx === activeIndex;

            return (
              <motion.button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                whileTap={{ scale: 0.985 }}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-xl border bg-white p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700",
                  selected
                    ? "border-primary-700 ring-1 ring-primary-700"
                    : "border-ink-200 hover:border-ink-300",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="hero-showcase-active"
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    aria-hidden="true"
                    className="absolute inset-x-3 -top-px h-0.5 rounded-full bg-primary-700"
                  />
                )}

                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ink-100 sm:h-11 sm:w-11">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-ink-900">
                    {item.categoryLabel.split(" ")[0]}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-extrabold tabular-nums text-primary-700">
                    {item.priceFormatted}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Verified Marketplace Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-900 px-4 py-3 text-white">
          <div className="flex items-center gap-2 text-xs font-medium text-primary-100 sm:text-sm">
            <ShieldCheck className="h-4 w-4 shrink-0 text-secondary-300" aria-hidden="true" />
            <span>Every seller reviewed before listing</span>
          </div>
          <Link
            href="/categories"
            className="text-xs font-semibold text-secondary-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300 sm:text-sm"
          >
            Browse categories
          </Link>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
