import Link from 'next/link'
import { ArrowRight, ImageOff } from 'lucide-react'

import { CONDITION_STYLES, formatPrice, timeAgo } from '@/components/public/listing-details/format'
import { conditionLabel } from '@/lib/api/public-listings'
import type { HomeListing } from '@/lib/api/home'
import { cn } from '@/lib/utils'

export const SECTION = 'container-x'

export const compact = (n: number) => n.toLocaleString('en-BD')

export function SectionHeader({
  id,
  eyebrow,
  title,
  text,
  href,
  cta,
  className,
}: {
  id: string
  eyebrow?: string
  title: string
  text?: string
  href?: string
  cta?: string
  className?: string
}) {
  return (
    <div className={cn('flex flex-col justify-between gap-4 sm:flex-row sm:items-end', className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-700">{eyebrow}</p>
        )}
        <h2
          id={id}
          className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl lg:text-[2rem]"
        >
          {title}
        </h2>
        {text && <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">{text}</p>}
      </div>

      {href && cta && (
        <Link
          href={href}
          className="group inline-flex w-fit shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
        >
          {cta}
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  )
}

/** Listing photo with a clean placeholder when the listing has no image. */
export function ListingImage({
  src,
  alt,
  className,
}: {
  src: string | null
  alt: string
  className?: string
}) {
  if (!src) {
    return (
      <div className={cn('flex items-center justify-center bg-ink-100 text-ink-300', className)}>
        <ImageOff className="h-8 w-8" aria-hidden="true" />
      </div>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className={cn('object-cover', className)} />
  )
}

export function ConditionBadge({ value, className }: { value: string; className?: string }) {
  const label = conditionLabel(value)
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm',
        CONDITION_STYLES[label] ?? 'bg-ink-700 text-white',
        className,
      )}
    >
      {label}
    </span>
  )
}

export function PriceTag({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        'rounded-lg bg-secondary-300 px-3 py-1 text-sm font-extrabold tabular-nums text-ink-900 shadow-sm',
        className,
      )}
    >
      {formatPrice(value)}
    </span>
  )
}

export function postedLabel(listing: HomeListing) {
  return listing.createdAt ? timeAgo(listing.createdAt) : ''
}