'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  ImageOff,
  Loader2Icon,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Truck,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import {
  confirmSale,
  getMySales,
  shipSale,
  type Order,
} from '@/lib/api/orders'
import { getSellerOverview } from '@/lib/api/overview'
import {
  deliveryRecipient,
  formatDeliveryAddress,
  orderStatusBadge,
  orderStatusLabel,
  paymentStatusBadge,
  paymentStatusLabel,
} from '@/lib/order-display'
import {
  getShipmentAction,
  SHIPMENT_FILTERS,
  SHIPMENT_FILTER_EMPTY,
  type ShipmentFilter,
} from '@/lib/seller-shipments'
import { cn } from '@/lib/utils'

type PendingAction = {
  type: 'confirm' | 'ship'
  order: Order
}

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback

const FILTER_LABEL: Record<ShipmentFilter, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
}

function ListSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-live="polite">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-ink-100 bg-white p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row">
            <Skeleton className="h-24 w-full rounded-xl sm:w-24" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
          <Skeleton className="mt-4 h-10 w-full rounded-xl sm:w-40" />
        </div>
      ))}
      <span className="sr-only">Loading pending shipments…</span>
    </div>
  )
}

function buyerName(order: Order) {
  return deliveryRecipient(order.delivery) !== 'Not provided'
    ? deliveryRecipient(order.delivery)
    : order.buyerName ?? 'Buyer'
}

function ShipmentCard({
  order,
  disabled,
  onAction,
}: {
  order: Order
  disabled: boolean
  onAction: (type: 'confirm' | 'ship', order: Order) => void
}) {
  const action = getShipmentAction(order)
  const delivery = order.delivery

  return (
    <article className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <Link
          href={`/browse-listings/${order.listingId}`}
          className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 ring-1 ring-ink-100 lg:h-24 lg:w-24"
        >
          {order.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={order.image}
              alt={order.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageOff className="h-7 w-7 text-ink-300" aria-hidden />
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <Link
                href={`/browse-listings/${order.listingId}`}
                className="line-clamp-2 text-base font-bold text-ink-900 hover:text-primary-800"
              >
                {order.title}
              </Link>
              <p className="mt-1 break-all text-xs text-ink-500">
                Order ID: <span className="font-mono">{order.id}</span>
              </p>
              <p className="mt-1 text-xs text-ink-500">
                {order.createdAt
                  ? `Ordered ${formatDate(order.createdAt)}`
                  : 'Order date unavailable'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span
                className={cn(
                  'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
                  orderStatusBadge(order.status),
                )}
              >
                {orderStatusLabel(order.status)}
              </span>
              <span
                className={cn(
                  'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
                  paymentStatusBadge(order.paymentStatus),
                )}
              >
                Payment: {paymentStatusLabel(order.paymentStatus)}
              </span>
            </div>
          </div>

          <dl className="mt-4 grid gap-3 border-t border-ink-100 pt-4 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <UserRound
                className="mt-0.5 h-4 w-4 shrink-0 text-ink-400"
                aria-hidden
              />
              <div className="min-w-0">
                <dt className="text-xs text-ink-500">Buyer</dt>
                <dd className="mt-0.5 break-words font-semibold text-ink-900">
                  {buyerName(order)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-ink-400">
                <span className="font-bold text-xs">৳</span>
              </span>
              <div>
                <dt className="text-xs text-ink-500">Order amount</dt>
                <dd className="mt-0.5 font-bold tabular-nums text-ink-900">
                  {formatPrice(order.total)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-ink-400"
                aria-hidden
              />
              <div className="min-w-0">
                <dt className="text-xs text-ink-500">Buyer phone</dt>
                <dd className="mt-0.5 break-words text-ink-800">
                  {delivery?.phone || 'Not provided'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-ink-400"
                aria-hidden
              />
              <div className="min-w-0">
                <dt className="text-xs text-ink-500">Shipping address</dt>
                <dd className="mt-0.5 break-words leading-5 text-ink-800">
                  {formatDeliveryAddress(delivery)}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-4">
            {action === 'confirm' && (
              <Button
                type="button"
                disabled={disabled}
                onClick={() => onAction('confirm', order)}
                className="h-10 rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white hover:bg-primary-800"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                Confirm order
              </Button>
            )}

            {action === 'ship' && (
              <Button
                type="button"
                disabled={disabled}
                onClick={() => onAction('ship', order)}
                className="h-10 rounded-xl bg-primary-700 px-4 text-sm font-semibold text-white hover:bg-primary-800"
              >
                <Truck className="h-4 w-4" aria-hidden />
                Mark as shipped
              </Button>
            )}

            {action === 'waiting-payment' && (
              <p className="flex items-center gap-2 text-xs font-medium text-amber-800">
                <Clock3 className="h-4 w-4" aria-hidden />
                Payment has not been confirmed. Actions unlock after payment is
                paid.
              </p>
            )}

            {action === 'waiting-buyer' && (
              <p className="flex items-center gap-2 text-xs font-medium text-violet-800">
                <Truck className="h-4 w-4" aria-hidden />
                Shipped. Waiting for the buyer to confirm delivery.
              </p>
            )}

            {action === 'completed' && (
              <p className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                Delivery confirmed by the buyer.
              </p>
            )}

            {action === 'unavailable' && (
              <p className="text-xs font-medium text-ink-500">
                This order is no longer part of the shipment queue.
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export default function SellerPendingShipmentsPage() {
  const [filter, setFilter] = useState<ShipmentFilter>('pending')
  const [orders, setOrders] = useState<Order[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [pendingCount, setPendingCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)

      Promise.all([getMySales(page, filter), getSellerOverview()])
        .then(([sales, overview]) => {
          if (cancelled) return
          setOrders(sales.data || [])
          setTotal(sales.total || 0)
          setTotalPages(Math.max(sales.totalPages || 1, 1))
          setPendingCount(overview.sales.pendingShipments)
        })
        .catch((loadError: unknown) => {
          if (cancelled) return
          setError(errorMessage(loadError, 'Could not load your shipments.'))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [filter, page, reloadKey])

  const handleFilterChange = (next: ShipmentFilter) => {
    setFilter(next)
    setPage(1)
  }

  const handleConfirmAction = async () => {
    if (!pendingAction || submitting) return

    const { type, order } = pendingAction
    setSubmitting(true)

    try {
      if (type === 'confirm') {
        await confirmSale(order.id)
        toast.success('Order confirmed', {
          description: 'Switch to Confirmed to mark it as shipped.',
        })
      } else {
        await shipSale(order.id)
        toast.success('Order marked as shipped', {
          description: 'The buyer can now confirm delivery from their order page.',
        })
      }
      setPendingAction(null)
      setReloadKey((key) => key + 1)
    } catch (actionError) {
      toast.error(
        errorMessage(actionError, 'Could not update this order. Please try again.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const actionLabels =
    pendingAction?.type === 'confirm'
      ? {
          title: 'Confirm this order?',
          description: `Confirm that payment for ${pendingAction.order.title} is verified and you accept this order. You can mark it as shipped afterward.`,
          button: 'Confirm order',
        }
      : {
          title: 'Mark this order as shipped?',
          description: pendingAction
            ? `Confirm that ${pendingAction.order.title} has been handed over for delivery to ${buyerName(pendingAction.order)}. The buyer will then be able to confirm delivery.`
            : '',
          button: 'Mark as shipped',
        }

  const empty = SHIPMENT_FILTER_EMPTY[filter]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-semibold text-secondary-700">
            Seller fulfillment
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            Pending Shipments
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-500">
            Confirm paid orders and mark them as shipped. Only orders owned by
            your seller account are shown.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            className="h-10 rounded-xl px-4"
          >
            <RefreshCw
              className={cn('h-4 w-4', loading && 'animate-spin')}
              aria-hidden
            />
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            render={<Link href="/dashboard/seller/sales" />}
            className="h-10 rounded-xl px-4"
          >
            <Package className="h-4 w-4" aria-hidden />
            Sales history
          </Button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs sm:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                Pending shipments
              </p>
              <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-ink-900">
                {pendingCount === null ? '—' : pendingCount}
              </p>
              <p className="mt-1 text-xs text-ink-500">
                Paid orders awaiting confirmation or shipment.
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Truck className="h-5 w-5" aria-hidden />
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs sm:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
            Shipment filters
          </p>
          <div
            className="mt-3 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter shipments by order status"
          >
            {SHIPMENT_FILTERS.map((value) => {
              const active = filter === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(value)}
                  className={cn(
                    'h-9 rounded-xl px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700',
                    active
                      ? 'bg-primary-700 text-white'
                      : 'border border-ink-200 bg-white text-ink-700 hover:border-primary-300 hover:text-primary-800',
                  )}
                >
                  {FILTER_LABEL[value]}
                </button>
              )
            })}
          </div>
          {!loading && !error && (
            <p className="mt-3 text-xs text-ink-500">
              {total === 1 ? '1 order' : `${total} orders`} in{' '}
              {FILTER_LABEL[filter].toLowerCase()}.
            </p>
          )}
        </div>
      </section>

      <section aria-live="polite">
        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs">
            <AlertCircle className="mx-auto h-9 w-9 text-red-600" aria-hidden />
            <h2 className="mt-3 font-heading text-xl font-bold text-ink-900">
              Couldn&apos;t load your shipments
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-ink-500">
              {error}
            </p>
            <Button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-5 h-10 rounded-xl bg-primary-700 px-5 text-white hover:bg-primary-800"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
              Try again
            </Button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-white px-5 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
              <Truck className="h-7 w-7" aria-hidden />
            </span>
            <h2 className="mt-4 font-heading text-lg font-bold text-ink-900">
              {empty.title}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-ink-500">
              {empty.text}
            </p>
            {filter !== 'confirmed' && (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleFilterChange('confirmed')}
                className="mt-5 h-10 rounded-xl px-4"
              >
                View confirmed orders
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <ShipmentCard
                key={order.id}
                order={order}
                disabled={submitting || pendingAction?.order.id === order.id}
                onAction={(type, target) =>
                  setPendingAction({ type, order: target })
                }
              />
            ))}
          </div>
        )}
      </section>

      {!loading && !error && totalPages > 1 && (
        <nav
          aria-label="Pending shipments pagination"
          className="flex items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white px-4 py-3 text-sm"
        >
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="h-9 rounded-xl px-3"
          >
            Previous
          </Button>
          <span className="text-xs font-medium text-ink-500">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="h-9 rounded-xl px-3"
          >
            Next
          </Button>
        </nav>
      )}

      <Dialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => !submitting && !open && setPendingAction(null)}
      >
        <DialogContent className="rounded-2xl border border-ink-100 bg-white p-4 sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900">
              {actionLabels.title}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-ink-600">
              {actionLabels.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setPendingAction(null)}
              className="h-10 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={() => void handleConfirmAction()}
              className="h-10 rounded-xl bg-primary-700 text-white hover:bg-primary-800"
            >
              {submitting ? (
                <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />
              ) : pendingAction?.type === 'confirm' ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden />
              ) : (
                <Truck className="h-4 w-4" aria-hidden />
              )}
              {submitting ? 'Updating…' : actionLabels.button}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
