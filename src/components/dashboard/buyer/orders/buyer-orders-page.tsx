'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlertIcon,
  ImageOff,
  Loader2Icon,
  MessageSquarePlus,
  ShoppingBagIcon,
  Star,
} from 'lucide-react'
import { toast } from 'sonner'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import StarRating from '@/components/public/listing-details/star-rating'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  confirmDelivery,
  getMyOrders,
  type Order,
} from '@/lib/api/orders'
import type { Review } from '@/lib/api/reviews'
import { cn } from '@/lib/utils'

import ReviewModal from './review-modal'

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 ring-blue-200',
  shipped: 'bg-violet-50 text-violet-800 ring-violet-200',
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-ink-100 text-ink-700 ring-ink-200',
  refunded: 'bg-amber-50 text-amber-800 ring-amber-200',
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getMyOrders(page)
        .then((res) => {
          if (cancelled) return
          setOrders(res.data)
          setTotal(res.total)
          setTotalPages(res.totalPages)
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
  }, [page, reloadKey])

  const openModal = (order: Order) => {
    setSelectedOrder(order)
    setModalOpen(true)
  }

  const handleReviewSaved = (orderId: string, review: Review) => {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, review } : order)),
    )
    setSelectedOrder((current) =>
      current && current.id === orderId ? { ...current, review } : current,
    )
  }

  const handleReviewDeleted = (orderId: string) => {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, review: null } : order)),
    )
    setSelectedOrder((current) =>
      current && current.id === orderId ? { ...current, review: null } : current,
    )
  }

  const handleConfirmDelivery = async (order: Order) => {
    if (confirmingId) return

    setConfirmingId(order.id)

    try {
      const { order: updated } = await confirmDelivery(order.id)

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? {
                ...item,
                ...updated,
                review: item.review,
              }
            : item,
        ),
      )

      setSelectedOrder((current) =>
        current && current.id === order.id
          ? { ...current, ...updated, review: current.review }
          : current,
      )

      toast.success('Delivery confirmed', {
        description: 'You can now leave a review for this order.',
      })
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setConfirmingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-secondary-700">Purchases</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Track your orders and review products once they are delivered.
          </p>
        </div>

        {!loading && !loadError && (
          <span className="rounded-full bg-primary-50 px-3.5 py-1.5 text-sm font-semibold text-primary-900">
            {total} {total === 1 ? 'order' : 'orders'}
          </span>
        )}
      </header>

      {loading ? (
        <div className="space-y-4" role="status" aria-live="polite">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-5 sm:flex-row sm:items-center"
            >
              <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-10 w-36 rounded-xl" />
            </div>
          ))}
          <span className="sr-only">Loading your orders...</span>
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold text-ink-900">
            Couldn&apos;t load your orders
          </h2>
          <p className="mt-1 text-sm text-ink-500">{loadError}</p>
          <Button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-5"
          >
            Try again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <ShoppingBagIcon className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">
            You haven&apos;t placed any orders yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            Explore verified listings and your completed purchases will appear here.
          </p>
          <Link
            href="/browse-listings"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white hover:bg-primary-900"
          >
            Browse listings
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {orders.map((order) => {
              const isDelivered = order.status === 'delivered'
              const canConfirmDelivery =
                order.status === 'shipped' && order.paymentStatus === 'paid'
              const isConfirming = confirmingId === order.id
              const review = order.review ?? null
              const badgeClass =
                STATUS_BADGE[order.status] ?? 'bg-ink-100 text-ink-700 ring-ink-200'

              return (
                <li
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs transition-colors hover:border-ink-200 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <Link
                      href={`/browse-listings/${order.listingId}`}
                      className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 ring-1 ring-ink-100"
                    >
                      {order.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={order.image}
                          alt={order.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageOff className="h-6 w-6 text-ink-300" aria-hidden />
                      )}
                    </Link>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1',
                            badgeClass,
                          )}
                        >
                          {order.status}
                        </span>
                        {order.createdAt && (
                          <span className="text-xs text-ink-500">
                            Ordered {formatDate(order.createdAt)}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/browse-listings/${order.listingId}`}
                        className="block truncate text-base font-semibold text-ink-900 hover:text-primary-800"
                      >
                        {order.title}
                      </Link>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        <span className="font-bold tabular-nums text-primary-800">
                          {formatPrice(order.total)}
                        </span>

                        {review && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-ink-600">
                            <StarRating value={review.rating} className="h-3.5 w-3.5" />
                            <span className="font-medium">Reviewed</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:justify-end">
                    <Link
                      href={`/dashboard/buyer/orders/${order.id}`}
                      className="inline-flex h-10 items-center rounded-xl bg-primary-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-800 sm:text-sm"
                    >
                      Order details
                    </Link>
                    <Link
                      href={`/browse-listings/${order.listingId}`}
                      className="inline-flex h-10 items-center rounded-xl border border-ink-200 bg-white px-4 text-xs font-semibold text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-800 sm:text-sm"
                    >
                      View listing
                    </Link>

                    {canConfirmDelivery && (
                      <Button
                        type="button"
                        onClick={() => handleConfirmDelivery(order)}
                        disabled={Boolean(confirmingId)}
                        className="h-10 rounded-xl bg-primary-700 px-4 text-xs font-semibold text-white hover:bg-primary-900 sm:text-sm"
                      >
                        {isConfirming ? (
                          <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" aria-hidden />
                        )}
                        {isConfirming ? 'Confirming...' : 'Confirm delivery'}
                      </Button>
                    )}

                    {isDelivered && !review && (
                      <Button
                        type="button"
                        onClick={() => openModal(order)}
                        className="h-10 rounded-xl bg-primary-700 px-4 text-xs font-semibold text-white hover:bg-primary-900 sm:text-sm"
                      >
                        <MessageSquarePlus className="h-4 w-4" aria-hidden />
                        Write a Review
                      </Button>
                    )}

                    {isDelivered && review && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openModal(order)}
                        className="h-10 rounded-xl border-primary-200 bg-primary-50/70 px-4 text-xs font-semibold text-primary-900 hover:bg-primary-100 sm:text-sm"
                      >
                        <Star className="h-4 w-4 fill-secondary-400 text-secondary-500" aria-hidden />
                        View Review
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          {totalPages > 1 && (
            <nav
              aria-label="Orders pagination"
              className="flex items-center justify-between border-t border-ink-100 pt-4"
            >
              <p className="text-xs text-ink-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-lg"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 rounded-lg"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}

      <ReviewModal
        key={`${selectedOrder?.id ?? 'none'}-${selectedOrder?.review?.id ?? 'new'}-${modalOpen}`}
        order={selectedOrder}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSaved={handleReviewSaved}
        onDeleted={handleReviewDeleted}
      />
    </div>
  )
}
