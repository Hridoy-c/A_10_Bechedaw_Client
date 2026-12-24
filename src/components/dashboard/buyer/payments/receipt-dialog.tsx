'use client'

import { useEffect, useState } from 'react'
import { ExternalLink, ReceiptIcon } from 'lucide-react'

import { formatPrice } from '@/components/public/listing-details/format'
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
import { getPaymentReceipt, type PaymentReceipt } from '@/lib/api/payments'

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

type ReceiptState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; receipt: PaymentReceipt }

export default function ReceiptDialog({
  open,
  onOpenChange,
  orderId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string | null
}) {
  const [state, setState] = useState<ReceiptState>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!open || !orderId) return
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setState({ status: 'loading' })
      getPaymentReceipt(orderId)
        .then((result) => {
          if (!cancelled) setState({ status: 'ready', receipt: result.receipt })
        })
        .catch((error: unknown) => {
          if (!cancelled) setState({ status: 'error', message: errorMessage(error) })
        })
    })

    return () => {
      cancelled = true
    }
  }, [open, orderId, reloadKey])

  const receipt = state.status === 'ready' ? state.receipt : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ReceiptIcon className="h-5 w-5 text-primary-700" aria-hidden />
            Payment receipt summary
          </DialogTitle>
          <DialogDescription>
            Generated from your paid Bechedaw order record.
          </DialogDescription>
        </DialogHeader>

        {state.status === 'loading' ? (
          <div className="space-y-3 py-2" role="status" aria-live="polite">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <span className="sr-only">Loading receipt...</span>
          </div>
        ) : state.status === 'error' ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p className="font-semibold">Receipt unavailable</p>
            <p className="mt-1">{state.message}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-3 rounded-lg"
            >
              Try again
            </Button>
          </div>
        ) : receipt ? (
          <div className="space-y-4">
            <dl className="space-y-3 rounded-xl border border-ink-100 bg-ink-50/60 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Receipt no.</dt>
                <dd className="font-mono font-semibold text-ink-900">
                  {receipt.receiptNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Order</dt>
                <dd className="font-semibold text-ink-900">{receipt.orderCode}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Item</dt>
                <dd className="max-w-[60%] truncate text-right font-semibold text-ink-900">
                  {receipt.title}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Amount paid</dt>
                <dd className="font-bold tabular-nums text-ink-900">
                  {formatPrice(receipt.amount)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Method</dt>
                <dd className="font-medium text-ink-900">
                  {receipt.method === 'stripe' ? 'Card via Stripe' : receipt.method}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-500">Paid on</dt>
                <dd className="font-medium text-ink-900">
                  {formatTimestamp(receipt.paidAt)}
                </dd>
              </div>
              {receipt.buyerName && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-500">Buyer</dt>
                  <dd className="font-medium text-ink-900">{receipt.buyerName}</dd>
                </div>
              )}
            </dl>

            <p className="rounded-xl bg-primary-50 p-3 text-xs leading-relaxed text-primary-900">
              {receipt.notice}
            </p>

            {receipt.hostedReceiptUrl && (
              <a
                href={receipt.hostedReceiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-primary-200 bg-white text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50"
              >
                Open Stripe hosted receipt
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            )}
          </div>
        ) : null}

        <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-10 w-full rounded-xl"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
