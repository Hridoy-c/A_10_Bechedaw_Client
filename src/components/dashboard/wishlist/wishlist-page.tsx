'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { CircleAlertIcon, HeartIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { removeFromWishlist } from '@/lib/actions/wishlist'
import { getWishlist, type WishlistItem } from '@/lib/api/wishlist'
import { useRouter } from "next/navigation";

import RemoveWishlistDialog from './remove-wishlist-dialog'
import WishlistCard from './wishlist-card'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [pending, setPending] = useState<WishlistItem | null>(null)
  const [removing, setRemoving] = useState(false)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getWishlist()
        .then(({ data }) => {
          if (!cancelled) setItems(data)
        })
        .catch((e: unknown) => {
          if (!cancelled) setLoadError(errorMessage(e))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const handleConfirmRemove = async () => {
    if (!pending) return
    const target = pending

    setRemoving(true)
    try {
      await removeFromWishlist(target.listingId)
      // The count in the header comes from items.length, so it updates right away.
      setItems((current) => current.filter((item) => item.listingId !== target.listingId))
      toast.success('Removed from wishlist', { description: target.listing?.title })
      setPending(null)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setRemoving(false)
    }
  }

const handleBuy = (item: WishlistItem) => {
  const listingId = item.listing?.id ?? item.listingId;

  if (!listingId) {
    toast.error("Unable to open checkout. Listing ID is missing.");
    return;
  }

  router.push(`/checkout/${encodeURIComponent(listingId)}`);
};

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-secondary-700">Saved items</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">My Wishlist</h1>
          <p className="mt-1 text-sm text-ink-500">
            Keep track of listings you like and come back when you&apos;re ready to buy.
          </p>
        </div>

        {!loading && !loadError && (
          <span className="rounded-full bg-primary-50 px-3.5 py-1.5 text-sm font-semibold text-primary-900">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        )}
      </header>

      {loading ? (
        <div
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-live="polite"
        >
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
          <span className="sr-only">Loading your wishlist...</span>
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
          <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold text-ink-900">Couldn&apos;t load your wishlist</h2>
          <p className="mt-1 text-sm text-ink-500">{loadError}</p>
          <Button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-5">
            Try again
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <HeartIcon className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">Your wishlist is empty</h2>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            Tap the heart on any listing to save it here for later.
          </p>
          <Link
            href="/browse-listings"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white hover:bg-primary-900"
          >
            Browse listings
          </Link>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <li key={item.listingId}>
              <WishlistCard item={item} onRemove={setPending} onBuy={handleBuy} />
            </li>
          ))}
        </ul>
      )}

      <RemoveWishlistDialog
        item={pending}
        removing={removing}
        onCancel={() => setPending(null)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  )
}