"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react";
import {
  FEATURED_LISTINGS,
  type ListingFilterGroup,
} from "@/lib/data/listings";
import { cn } from "@/lib/utils";

const FILTER_TABS: readonly ("All" | ListingFilterGroup)[] = [
  "All",
  "Electronics",
  "Home & Living",
  "Mobility & Study",
];

export default function FeaturedListingsSection() {
  const [activeGroup, setActiveGroup] = useState<"All" | ListingFilterGroup>("All");

  const visibleListings = useMemo(() => {
    if (activeGroup === "All") return FEATURED_LISTINGS;
    return FEATURED_LISTINGS.filter((item) => item.filterGroup === activeGroup);
  }, [activeGroup]);

  return (
    <section
      aria-labelledby="recent-listings-heading"
      className="border-b border-ink-100 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-[85vw]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <h2
              id="recent-listings-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Recent listings
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Sample pre-owned items with clear condition grades, locations, and
              asking prices.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter recent listings"
              className="flex flex-wrap items-center gap-2"
            >
              {FILTER_TABS.map((tab) => {
                const selected = activeGroup === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveGroup(tab)}
                    className={cn(
                      "min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:text-sm",
                      selected
                        ? "border-primary-700 bg-primary-700 text-white"
                        : "border-ink-200 bg-white text-ink-700 hover:border-primary-700 hover:text-primary-800",
                    )}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleListings.map((item) => (
            <Link
              key={item.id}
              href={`/browse-listings/${item.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-colors hover:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              {/* 4:3 Photo + signature Warm Amber Price Flag */}
              <div className="relative aspect-4/3 w-full overflow-hidden bg-ink-100">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover"
                />

                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink-800 ring-1 ring-ink-200">
                  {item.condition}
                </span>

                <span className="absolute bottom-3 left-3 rounded-lg bg-secondary-300 px-3 py-1 text-sm font-extrabold tabular-nums text-ink-900 shadow-xs">
                  {item.priceFormatted}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-semibold text-primary-700">
                    {item.categoryLabel}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-ink-900 group-hover:text-primary-800 sm:text-lg">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink-100 pt-3.5 text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1 font-medium text-ink-700">
                    <MapPin className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
                    {item.location}
                  </span>

                  <span className="inline-flex items-center gap-1 truncate">
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary-700" aria-hidden="true" />
                    <span className="truncate">{item.sellerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{item.postedLabel}</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-9 flex justify-start sm:justify-end">
          <Link
            href="/browse-listings"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-900 transition-colors hover:border-primary-700 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>Browse all listings</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
