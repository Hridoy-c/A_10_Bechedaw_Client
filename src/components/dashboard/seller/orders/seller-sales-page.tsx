'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlertIcon,
  ImageOff,
  Loader2Icon,
  MapPin,
  Phone,
  ReceiptIcon,
  Truck,
} from 'lucide-react'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { markSaleDelivered } from '@/lib/actions/orders'
import { getMySales, type Order } from '@/lib/api/orders'
import { cn } from '@/lib/utils'

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'refunded', label: 'Refunded' },
] as const

const STATUS_BADGE: Record<string, string> = {
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  paid: 'bg-primary-50 text-primary-800 ring-primary-200',
  refunded: 'bg-amber-50 text-amber-800 ring-amber-200',
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

export default function SellerSalesPage() {
  const [sales, setSales] = useState<Order[]>([])
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getMySales(page, statusFilter)
        .then((res) => {
          if (cancelled) return
          setSales(res.data)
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
  }, [page, statusFilter, reloadKey])

  const handleMarkDelivered = async (order: Order) => {
    if (updatingId) return
    setUpdatingId(order.id)

    try {
      const { order: updated } = await markSaleDelivered(order.id)
      setSales((current) =>
        current.map((item) =>
          item.id === order.id
            ? { ...item, status: updated.status, deliveredAt: updated.deliveredAt }
            : item,
        ),
      )
      toast.success('Marked as delivered', { description: order.title })
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-secondary-700">Seller orders</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">
            My Sales
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            View orders placed for your listings and mark paid orders as delivered.
          </p>
        </div>

        {!loading && !loadError && (
          <span className="rounded-full bg-primary-50 px-3.5 py-1.5 text-sm font-semibold text-primary-900">
            {total} {total === 1 ? 'order' : 'orders'}
          </span>
        )}
      </header>

      {/* Status filter pills */}
      <div
        role="group"
        aria-label="Filter sales by status"
        className="flex flex-wrap items-center gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setStatusFilter(tab.value)
                setPage(1)
              }}
              className={cn(
                'h-9 rounded-full border px-4 text-xs font-semibold transition-colors sm:text-sm',
                active
                  ? 'border-primary-700 bg-primary-700 text-white'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-primary-700 hover:text-primary-800',
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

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
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-10 w-36 rounded-xl" />
            </div>
          ))}
          <span className="sr-only">Loading your sales...</span>
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold text-ink-900">
            Couldn&apos;t load your sales
          </h2>
          <p className="mt-1 text-sm text-ink-500">{loadError}</p>
          <Button type="button" onClick={() => setReloadKey((k) => k + 1)} className="mt-5">
            Try again
          </Button>
        </div>
      ) : sales.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <ReceiptIcon className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">
            No sales found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            {statusFilter === 'all'
              ? 'When buyers purchase your listings, their orders will appear here.'
              : `No ${statusFilter} orders right now.`}
          </p>
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {sales.map((order) => {
              const badgeClass =
                STATUS_BADGE[order.status] ?? 'bg-ink-100 text-ink-700 ring-ink-200'
              const isPaid = order.paymentStatus === 'paid'
              const isDelivered = order.status === 'delivered'
              const busy = updatingId === order.id

              return (
                <li
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5 lg:flex-row lg:items-center"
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

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-600 sm:text-sm">
                        <span className="font-bold tabular-nums text-primary-800">
                          {formatPrice(order.total)}
                        </span>
                        <span>
                          Buyer: <strong className="font-semibold text-ink-800">{order.buyerName ?? 'Buyer'}</strong>
                        </span>
                      </div>

                      {order.delivery && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-ink-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                            {[order.delivery.area, order.delivery.district, order.delivery.division]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                          {order.delivery.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              {order.delivery.phone}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:justify-end">
                    <Link
                      href={`/browse-listings/${order.listingId}`}
                      className="inline-flex h-10 items-center rounded-xl border border-ink-200 bg-white px-4 text-xs font-semibold text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-800 sm:text-sm"
                    >
                      View listing
                    </Link>

                    {isPaid && (
                      <Button
                        type="button"
                        disabled={busy || Boolean(updatingId)}
                        onClick={() => handleMarkDelivered(order)}
                        className="h-10 rounded-xl bg-primary-700 px-4 text-xs font-semibold text-white hover:bg-primary-900 sm:text-sm"
                      >
                        {busy ? (
                          <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />
                        ) : (
                          <Truck className="h-4 w-4" aria-hidden />
                        )}
                        {busy ? 'Updating...' : 'Mark as Delivered'}
                      </Button>
                    )}

                    {isDelivered && (
                      <span className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 sm:text-sm">
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        Delivered
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          {totalPages > 1 && (
            <nav
              aria-label="Sales pagination"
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
    </div>
  )
}
