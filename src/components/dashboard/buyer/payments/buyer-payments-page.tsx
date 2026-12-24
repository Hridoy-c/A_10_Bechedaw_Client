'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  CircleAlertIcon,
  ImageOff,
  ReceiptIcon,
} from 'lucide-react'

import { formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getMyPayments, type BuyerPayment } from '@/lib/api/payments'

import ReceiptDialog from './receipt-dialog'

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.'

function formatTimestamp(value: string | null) {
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

export default function BuyerPaymentsPage() {
  const [payments, setPayments] = useState<BuyerPayment[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [receiptOpen, setReceiptOpen] = useState(false)
  const [receiptOrderId, setReceiptOrderId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)
      getMyPayments(page)
        .then((result) => {
          if (cancelled) return
          setPayments(result.data ?? [])
          setTotal(result.total ?? 0)
          setTotalPages(Math.max(1, result.totalPages ?? 1))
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
  }, [page, reloadKey])

  const openReceipt = (orderId: string) => {
    setReceiptOrderId(orderId)
    setReceiptOpen(true)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-secondary-700">Purchases</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Paid orders only, confirmed by the backend from your order records.
          </p>
        </div>
        {!loading && !error && (
          <span className="rounded-full bg-primary-50 px-3.5 py-1.5 text-sm font-semibold text-primary-900">
            {total} {total === 1 ? 'payment' : 'payments'}
          </span>
        )}
      </header>

      {loading ? (
        <div className="space-y-4" role="status" aria-live="polite">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-5"
            >
              <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>
          ))}
          <span className="sr-only">Loading payment history...</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
          <h2 className="mt-3 text-lg font-semibold text-ink-900">
            Couldn&apos;t load payment history
          </h2>
          <p className="mt-1 text-sm text-ink-500">{error}</p>
          <Button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-5 rounded-xl bg-primary-700 text-white hover:bg-primary-800"
          >
            Try again
          </Button>
        </div>
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <ReceiptIcon className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">
            No payments yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            Once a Stripe payment for your order is confirmed, it will appear here.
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
            {payments.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <Link
                    href={`/dashboard/buyer/orders/${payment.orderId}`}
                    className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50 ring-1 ring-ink-100"
                  >
                    {payment.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={payment.image}
                        alt={payment.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageOff className="h-5 w-5 text-ink-300" aria-hidden />
                    )}
                  </Link>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                        Paid
                      </span>
                      <span className="font-mono text-xs text-ink-500">
                        {payment.receiptNumber}
                      </span>
                    </div>
                    <Link
                      href={`/dashboard/buyer/orders/${payment.orderId}`}
                      className="block truncate text-base font-semibold text-ink-900 hover:text-primary-800"
                    >
                      {payment.title}
                    </Link>
                    <p className="text-xs text-ink-500">
                      {payment.orderCode} · Paid {formatTimestamp(payment.paidAt)} ·{' '}
                      {payment.method === 'stripe' ? 'Card via Stripe' : payment.method}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:justify-end">
                  <span className="text-sm font-bold tabular-nums text-primary-800">
                    {formatPrice(payment.amount)}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openReceipt(payment.orderId)}
                    className="h-10 rounded-xl px-4 text-xs font-semibold sm:text-sm"
                  >
                    <ReceiptIcon className="h-4 w-4" aria-hidden />
                    View receipt
                  </Button>
                  <Link
                    href={`/dashboard/buyer/orders/${payment.orderId}`}
                    className="inline-flex h-10 items-center rounded-xl bg-primary-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-800 sm:text-sm"
                  >
                    Order details
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <nav
              aria-label="Payment history pagination"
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
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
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
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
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

      <ReceiptDialog
        open={receiptOpen}
        onOpenChange={(open) => {
          setReceiptOpen(open)
          if (!open) setReceiptOrderId(null)
        }}
        orderId={receiptOrderId}
      />    </div>
  )
}
