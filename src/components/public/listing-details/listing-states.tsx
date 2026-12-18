import Link from 'next/link'
import { CircleSlash, PackageX, SearchX } from 'lucide-react'

import type { ListingStatus } from './types'

export function ListingNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <SearchX className="h-8 w-8" aria-hidden />
      </span>
      <h1 className="mt-5 font-heading text-2xl font-bold text-ink-900">Product not found</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-500">
        This listing may have been removed, or the link is incorrect. Try browsing our latest listings instead.
      </p>
      <Link
        href="/browse-listings"
        className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white hover:bg-primary-900"
      >
        Browse listings
      </Link>
    </main>
  )
}

export function StatusBanner({ status }: { status: ListingStatus }) {
  if (status === 'available') return null

  const isSold = status === 'sold'
  const Icon = isSold ? PackageX : CircleSlash

  return (
    <div
      role="status"
      className={
        isSold
          ? 'flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800'
          : 'flex items-start gap-3 rounded-2xl border border-secondary-200 bg-secondary-50 p-4 text-secondary-700'
      }
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="text-sm">
        <p className="font-semibold">{isSold ? 'This item has been sold' : 'This item is currently unavailable'}</p>
        <p className="mt-0.5">
          {isSold
            ? 'You can still view the details, or look at similar items below.'
            : 'The seller has paused this listing. Check back later or browse similar items below.'}
        </p>
      </div>
    </div>
  )
}