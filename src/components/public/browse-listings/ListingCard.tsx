"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Eye, Heart, MapPin } from "lucide-react";


import { CATEGORY_META } from "./mockListings";
import type { Listing } from "./types";
import Link from "next/link";

const CONDITION_STYLES: Record<string, string> = {
  New: "bg-emerald-600 text-white",
  "Like New": "bg-primary-700 text-white",
  Used: "bg-ink-700 text-white",
  Refurbished: "bg-violet-600 text-white",
};
type ListingCardProps = {
  listing: Listing
  view?: string
  /** Pass both to control the heart from outside (saved via the wishlist API). */
  saved?: boolean
  onToggleSaved?: () => void
}
export const formatPrice = (n: number) => `৳ ${n.toLocaleString("en-BD")}`;

export default function ListingCard({ listing, view = 'grid', saved: savedProp, onToggleSaved }: ListingCardProps) {
  const [localSaved, setLocalSaved] = useState(false)
  const saved = savedProp ?? localSaved
  const isList = view === "list";
  const meta = CATEGORY_META[listing.category as keyof typeof CATEGORY_META];
  const Icon = meta?.icon;
  const tint = meta?.tint ?? "bg-primary-50 text-primary-700";

  const toggleSaved = () => {
    if (onToggleSaved) {
      onToggleSaved()
      return
    }

    const next = !localSaved
    setLocalSaved(next)

    if (next) {
      toast.success('Added to wishlist', { description: listing.title })
    } else {
      toast.info('Removed from wishlist', { description: listing.title })
    }
  }

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl hover:shadow-primary-900/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        isList ? "sm:flex-row" : ""
      }`}
    >
      {/* Image */}
      <div className={`relative shrink-0 ${isList ? "sm:w-72" : ""}`}>
        <div
          className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden ${tint} ${
            isList ? "sm:aspect-auto sm:h-full sm:min-h-[200px]" : ""
          }`}
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "14px 14px",
            backgroundPositionX: "4px",
          }}
        >
          {listing.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={listing.image}
              alt={listing.title}
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/85 shadow-sm ring-1 ring-ink-100 transition duration-300 group-hover:scale-105 motion-reduce:transition-none">
              {Icon ? (
                <Icon className="h-9 w-9" strokeWidth={1.6} aria-hidden />
              ) : null}
            </span>
          )}
        </div>

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            CONDITION_STYLES[listing.condition] ?? "bg-ink-700 text-white"
          }`}
        >
          {listing.condition}
        </span>

        <button
          type="button"
          onClick={toggleSaved}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${listing.title} from wishlist`
              : `Add ${listing.title} to wishlist`
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-500 shadow-sm backdrop-blur transition hover:text-rose-500 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          <Heart
            className={`h-[18px] w-[18px] ${saved ? "fill-rose-500 text-rose-500" : ""}`}
            aria-hidden
          />
        </button>

        {/* Price tag */}
        <div
          className={`absolute left-4 z-10 ${
            isList
              ? "bottom-0 translate-y-1/2 sm:bottom-3 sm:translate-y-0"
              : "bottom-0 translate-y-1/2"
          }`}
        >
          <span
            className="relative block bg-secondary-400 py-1.5 pl-6 pr-3.5 font-heading text-[15px] font-bold text-ink-900 shadow-sm"
            style={{
              clipPath: "polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)",
            }}
          >
            <span className="absolute left-[9px] top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-ink-900/30" />
            {formatPrice(listing.price)}
          </span>
        </div>
      </div>

      {/* Body */}
      <div
        className={`flex flex-1 flex-col gap-1.5 px-5 pb-5 ${isList ? "pt-6 sm:pt-5" : "pt-7"}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
          {listing.category}
        </p>
        <h3 className="line-clamp-1 font-heading text-base font-semibold leading-snug text-ink-900">
          {listing.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-500">
          {listing.description}
        </p>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-600">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-primary-600"
            aria-hidden
          />
          {listing.location}
        </p>

        <button
          type="button"
          onClick={() =>
            toast.info("Listing details are coming soon.", {
              description: listing.title,
            })
          }
          className={`mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
            isList ? "w-full sm:w-auto sm:self-start" : "w-full"
          }`}
        >
        
           <Link
          href={`/browse-listings/${listing.id}`}
          className={`mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
            isList ? 'w-full sm:w-auto sm:self-start' : 'w-full'
          }`}
        >
          <Eye className="h-4 w-4" aria-hidden />
          View details
        </Link>
        </button>
      </div>
    </article>
  );
}
