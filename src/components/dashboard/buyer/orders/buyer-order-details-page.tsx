'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock3,
  CreditCard,
  ImageOff,
  Loader2Icon,
  MapPin,
  MessageSquarePlus,
  Package,
  Phone,
  ReceiptIcon,
  RefreshCw,
  Star,
  Store,
  Truck,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'

import { formatDate, formatPrice, initials } from '@/components/public/listing-details/format'
import StarRating from '@/components/public/listing-details/star-rating'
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
  confirmDelivery,
  getMyOrder,
  type Order,
} from '@/lib/api/orders'
import type { Review } from '@/lib/api/reviews'
import {
  deliveryRecipient,
  formatDeliveryAddress,
  getOrderTimeline,
  orderStatusBadge,
  orderStatusLabel,
  paymentStatusBadge,
  paymentStatusLabel,
} from '@/lib/order-display'
import { cn } from '@/lib/utils'

import ReceiptDialog from '@/components/dashboard/buyer/payments/receipt-dialog'
import ReviewModal from './review-modal'

const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'

function formatTimestamp(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="space-y-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <div className="flex flex-col gap-4 sm:flex-row">
              <Skeleton className="h-28 w-full rounded-xl sm:w-28" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <Skeleton className="h-5 w-40" />
            <div className="mt-5 space-y-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="flex gap-3">
                  <Skeleton className="h-6 w-6 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
      <span className="sr-only">Loading order details…</span>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-400" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-ink-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium leading-6 text-ink-900">
          {children}
        </dd>
      </div>
    </div>
  )
}

export default function BuyerOrderDetailsPage({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)

      getMyOrder(orderId)
        .then((response) => {
          if (!cancelled) setOrder(response.order)
        })
        .catch((loadError: unknown) => {
          if (!cancelled) setError(errorMessage(loadError))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [orderId, reloadKey])

  const handleConfirmDelivery = async () => {
    if (!order || confirming) return
    setConfirming(true)

    try {
      const { order: updated } = await confirmDelivery(order.id)
      setOrder((current) =>
        current
          ? {
              ...current,
              ...updated,
              seller: current.seller,
              review: current.review,
            }
          : current,
      )
      setConfirmOpen(false)
      toast.success('Delivery confirmed', {
        description: 'You can now leave a review for this order.',
      })
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setConfirming(false)
    }
  }

  const handleReviewSaved = (_orderId: string, review: Review) => {
    setOrder((current) => (current ? { ...current, review } : current))
  }

  const handleReviewDeleted = () => {
    setOrder((current) => (current ? { ...current, review: null } : current))
  }

  if (loading) {
    return <DetailsSkeleton />
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-9 w-9 text-rose-600" aria-hidden />
        <h1 className="mt-3 font-heading text-xl font-bold text-ink-900">
          Couldn&apos;t load this order
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {error ?? 'Order not found.'}
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="h-10 rounded-xl bg-primary-700 px-5 text-white hover:bg-primary-800"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </Button>
          <Button
            type="button"
            variant="outline"
            render={<Link href="/dashboard/buyer/orders" />}
            className="h-10 rounded-xl px-5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to my orders
          </Button>
        </div>
      </div>
    )
  }

  const canConfirmDelivery =
    order.status === 'shipped' && order.paymentStatus === 'paid'
  const isDelivered = order.status === 'delivered'
  const timeline = getOrderTimeline(order)
  const delivery = order.delivery
  const seller = order.seller
  const sellerDisplayName =
    seller?.businessName ?? order.sellerName ?? seller?.name ?? 'Seller'
  const review = order.review ?? null
  const deliveryNote = delivery?.note || delivery?.instructions

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/dashboard/buyer/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to my orders
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-secondary-700">
              Purchase details
            </p>
            <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
              Order details
            </h1>
            <p className="mt-1 break-all text-sm text-ink-500">
              Order ID: <span className="font-mono text-ink-700">{order.id}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={cn(
                'inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1',
                orderStatusBadge(order.status),
              )}
            >
              {orderStatusLabel(order.status)}
            </span>
            <span
              className={cn(
                'inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1',
                paymentStatusBadge(order.paymentStatus),
              )}
            >
              Payment: {paymentStatusLabel(order.paymentStatus)}
            </span>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Product / order summary */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href={`/browse-listings/${order.listingId}`}
                className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 ring-1 ring-ink-100 sm:h-24 sm:w-24"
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
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
                  Item
                </p>
                <Link
                  href={`/browse-listings/${order.listingId}`}
                  className="mt-1 block text-lg font-bold text-ink-900 hover:text-primary-800"
                >
                  {order.title}
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
                  <span className="font-bold tabular-nums text-primary-800">
                    {formatPrice(order.total)}
                  </span>
                  {order.createdAt && (
                    <span>Ordered {formatDate(order.createdAt)}</span>
                  )}
                </div>
              </div>

              <Link
                href={`/browse-listings/${order.listingId}`}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-800"
              >
                View listing
              </Link>
            </div>
          </section>

          {/* Timeline */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-lg font-bold text-ink-900">Order timeline</h2>
            <p className="mt-1 text-sm text-ink-500">
              Updates appear as your order moves through each stage.
            </p>

            <ol className="mt-6 space-y-0">
              {timeline.map((step, index) => {
                const isLast = index === timeline.length - 1
                return (
                  <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
                    {!isLast && (
                      <span
                        aria-hidden
                        className={cn(
                          'absolute left-3 top-7 h-[calc(100%-1.25rem)] w-px',
                          step.complete ? 'bg-primary-200' : 'bg-ink-200',
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        'relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                        step.complete
                          ? 'bg-primary-700 text-white'
                          : 'bg-white text-ink-300 ring-1 ring-ink-200',
                        step.current && 'ring-4 ring-primary-100',
                      )}
                    >
                      {step.complete ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                      ) : (
                        <Circle className="h-3 w-3" aria-hidden />
                      )}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p
                        className={cn(
                          'text-sm font-semibold',
                          step.complete ? 'text-ink-900' : 'text-ink-500',
                        )}
                      >
                        {step.label}
                        {step.current && (
                          <span className="ml-2 rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-800">
                            Current
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-500">
                        {step.complete
                          ? formatTimestamp(step.date)
                          : 'Pending'}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          {/* Shipping address */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                <Truck className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink-900">
                  Shipping address
                </h2>
                <p className="text-xs text-ink-500">
                  Delivery details provided at checkout.
                </p>
              </div>
            </div>

            {delivery ? (
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <InfoRow icon={UserRound} label="Recipient">
                  {deliveryRecipient(delivery)}
                </InfoRow>
                <InfoRow icon={Phone} label="Phone">
                  {delivery.phone || 'Not provided'}
                </InfoRow>
                <InfoRow icon={CreditCard} label="Email">
                  {delivery.email || 'Not provided'}
                </InfoRow>
                <InfoRow icon={MapPin} label="Delivery address">
                  {formatDeliveryAddress(delivery)}
                </InfoRow>
                {deliveryNote && (
                  <div className="rounded-xl bg-ink-50 p-3 sm:col-span-2">
                    <p className="text-xs font-medium text-ink-500">
                      Delivery instructions
                    </p>
                    <p className="mt-1 text-sm text-ink-700">{deliveryNote}</p>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-4 text-sm text-ink-500">
                Shipping information is not available for this order.
              </p>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Next action */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs">
            <h2 className="text-lg font-bold text-ink-900">Next step</h2>

            {canConfirmDelivery ? (
              <>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Your order is marked as shipped. Confirm delivery once you
                  have received the item so you can review it.
                </p>
                <Button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="mt-4 h-11 w-full rounded-xl bg-primary-700 text-sm font-semibold text-white hover:bg-primary-800"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                  Confirm delivery
                </Button>
              </>
            ) : isDelivered ? (
              review ? (
                <>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    Delivery is confirmed. Your review is linked to this
                    purchase.
                  </p>
                  <div className="mt-4 rounded-xl border border-ink-100 bg-ink-50/70 p-3.5">
                    <div className="flex items-center gap-2">
                      <StarRating
                        value={review.rating}
                        className="h-4 w-4"
                      />
                      <span className="text-xs font-semibold text-ink-700">
                        {review.rating}.0
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-700">
                      {review.comment}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setReviewOpen(true)}
                    className="mt-4 h-11 w-full rounded-xl"
                  >
                    <Star
                      className="h-4 w-4 fill-secondary-400 text-secondary-500"
                      aria-hidden
                    />
                    View or edit review
                  </Button>
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    Delivery is confirmed. Share a review about the item and
                    handover.
                  </p>
                  <Button
                    type="button"
                    onClick={() => setReviewOpen(true)}
                    className="mt-4 h-11 w-full rounded-xl bg-primary-700 text-sm font-semibold text-white hover:bg-primary-800"
                  >
                    <MessageSquarePlus className="h-4 w-4" aria-hidden />
                    Leave a review
                  </Button>
                </>
              )
            ) : order.status === 'shipped' ? (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>
                  This order is marked as shipped, but delivery can only be
                  confirmed after payment status is paid.
                </p>
              </div>
            ) : order.status === 'confirmed' ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                The seller has confirmed your order and is preparing it for
                shipment.
              </p>
            ) : order.status === 'pending' ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {order.paymentStatus === 'paid'
                  ? 'Payment is complete. Waiting for the seller to confirm your order.'
                  : 'This order is waiting for payment confirmation.'}
              </p>
            ) : order.status === 'cancelled' ? (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                This order was cancelled. Contact support if you need help.
              </p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                This order was refunded. Payment details are shown below.
              </p>
            )}
          </section>

          {/* Seller info */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs">
            <h2 className="text-lg font-bold text-ink-900">Seller</h2>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-50 text-sm font-bold text-primary-800">
                {seller?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={seller.image}
                    alt={sellerDisplayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(sellerDisplayName)
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-900">
                  {sellerDisplayName}
                </p>
                {seller?.businessName && seller.name !== seller.businessName && (
                  <p className="truncate text-xs text-ink-500">
                    Contact: {seller.name}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-ink-50 p-3 text-xs text-ink-600">
              <Store className="h-4 w-4 shrink-0 text-primary-700" aria-hidden />
              <span>
                Seller ID: <span className="font-mono">{order.sellerId || seller?.id || '—'}</span>
              </span>
            </div>
          </section>

          {/* Payment info */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-ink-900">Payment</h2>
              <CreditCard className="h-5 w-5 text-ink-400" aria-hidden />
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Total</dt>
                <dd className="font-bold tabular-nums text-ink-900">
                  {formatPrice(order.total)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Payment status</dt>
                <dd>
                  <span
                    className={cn(
                      'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1',
                      paymentStatusBadge(order.paymentStatus),
                    )}
                  >
                    {paymentStatusLabel(order.paymentStatus)}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Method</dt>
                <dd className="font-medium text-ink-900">
                  {order.method === 'stripe' ? 'Card via Stripe' : order.method || '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Paid on</dt>
                <dd className="font-medium text-ink-900">
                  {order.paidAt ? formatTimestamp(order.paidAt) : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Order date</dt>
                <dd className="font-medium text-ink-900">
                  {order.createdAt ? formatTimestamp(order.createdAt) : '—'}
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-ink-50 p-3 text-xs leading-relaxed text-ink-600">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-primary-700" aria-hidden />
              Payment status is confirmed securely by the backend after Stripe
              processes the payment.
            </p>

            {order.paymentStatus === 'paid' && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setReceiptOpen(true)}
                className="mt-4 h-10 w-full rounded-xl"
              >
                <ReceiptIcon className="h-4 w-4" aria-hidden />
                View payment receipt
              </Button>
            )}

            {order.paymentStatus !== 'paid' && (
              <p className="mt-3 text-xs text-ink-500">
                A payment receipt summary becomes available after the backend
                confirms this order as paid.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Confirm delivery dialog */}
      <Dialog
        open={confirmOpen}
        onOpenChange={(next) => !confirming && setConfirmOpen(next)}
      >
        <DialogContent className="rounded-2xl border border-ink-100 bg-white p-4 sm:max-w-md sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ink-900">
              Confirm delivery?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-ink-600">
              Confirm only after you have received {order.title}. This marks
              the order as delivered and unlocks reviews.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={confirming}
              onClick={() => setConfirmOpen(false)}
              className="h-10 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={confirming}
              onClick={() => void handleConfirmDelivery()}
              className="h-10 rounded-xl bg-primary-700 text-white hover:bg-primary-800"
            >
              {confirming ? (
                <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <CheckCircle2 className="h-4 w-4" aria-hidden />
              )}
              {confirming ? 'Confirming…' : 'Confirm delivery'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReceiptDialog open={receiptOpen} onOpenChange={setReceiptOpen} orderId={order.id} />

      <ReviewModal
        key={`${order.id}-${review?.id ?? 'new'}-${reviewOpen}`}
        order={order}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        onSaved={handleReviewSaved}
        onDeleted={handleReviewDeleted}
      />
    </div>
  )
}
