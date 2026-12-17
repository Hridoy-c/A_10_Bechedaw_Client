'use client'

import { useState } from 'react'
import { Heart, MapPin } from 'lucide-react'
import { CATEGORY_META } from './mockListings'
import type { Listing } from './types'

const CONDITION_STYLES: Record<string, string> = {
  New: 'bg-emerald-600 text-white',
  'Like New': 'bg-[#167D76] text-white',
  Used: 'bg-slate-700 text-white',
  Refurbished: 'bg-violet-600 text-white',
}

export const formatPrice = (n: number) => `৳ ${n.toLocaleString('en-BD')}`

export default function ListingCard({ listing, view = 'grid' }: { listing: Listing; view?: string }) {
  const [saved, setSaved] = useState(false)
  const isList = view === 'list'
  const { icon: Icon, tint } = CATEGORY_META[listing.category as keyof typeof CATEGORY_META]

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-[#0F1F2E]/[0.07] shadow-[0_1px_2px_rgba(15,31,46,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-14px_rgba(15,31,46,0.3)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        isList ? 'sm:flex-row' : ''
      }`}
    >
      {/* Image */}
      <div className={`relative shrink-0 ${isList ? 'sm:w-72' : ''}`}>
        <div
          className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden ${tint} ${
            isList ? 'sm:aspect-auto sm:h-full sm:min-h-[200px]' : ''
          }`}
          style={{
            backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
            backgroundSize: '14px 14px',
            backgroundPositionX: '4px',
          }}
        >
          {listing.image ? (
            <img src={listing.image} alt={listing.title} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/80 shadow-sm transition duration-300 group-hover:scale-105 motion-reduce:transition-none">
              <Icon className="h-9 w-9" strokeWidth={1.6} aria-hidden />
            </span>
          )}
        </div>

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            CONDITION_STYLES[listing.condition]
          }`}
        >
          {listing.condition}
        </span>

        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${listing.title} from wishlist` : `Add ${listing.title} to wishlist`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm backdrop-blur transition hover:text-rose-500 active:scale-90"
        >
          <Heart className={`h-[18px] w-[18px] ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Price tag */}
        <div
          className={`absolute left-4 z-10 ${
            isList ? 'bottom-0 translate-y-1/2 sm:bottom-3 sm:translate-y-0' : 'bottom-0 translate-y-1/2'
          }`}
        >
          <span
            className="relative block bg-[#FFA51F] py-1.5 pl-6 pr-3.5 font-['Poppins'] text-[15px] font-bold text-[#0F1F2E]"
            style={{ clipPath: 'polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)' }}
          >
            <span className="absolute left-[9px] top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#0F1F2E]/30" />
            {formatPrice(listing.price)}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className={`flex flex-1 flex-col gap-1.5 px-4 pb-4 ${isList ? 'pt-6 sm:pt-5' : 'pt-7'}`}>
        <p className="text-xs font-medium text-[#167D76]">{listing.category}</p>
        <h3 className="line-clamp-1 font-['Poppins'] text-[15px] font-semibold leading-snug text-[#0F1F2E]">
          {listing.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-500">{listing.description}</p>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#167D76]" aria-hidden />
          {listing.location}
        </p>

        <button
          type="button"
          className={`mt-3 rounded-lg border border-[#167D76] px-4 py-2 text-sm font-semibold text-[#167D76] transition hover:bg-[#167D76] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#167D76]/40 ${
            isList ? 'w-full sm:w-auto sm:self-start' : 'w-full'
          }`}
        >
          View Details
        </button>
      </div>
    </article>
  )
}