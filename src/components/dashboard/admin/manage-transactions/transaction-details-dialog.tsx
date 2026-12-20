'use client'

import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CircleAlertIcon, ExternalLinkIcon, ReceiptIcon, RotateCcwIcon, ShoppingBagIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { getTransactionDetail, type TransactionDetail } from '@/lib/api/transactions'

import { formatDateTime, formatMoney, StatusBadge } from './transaction-ui'

type Result = { id: string; data?: TransactionDetail; error?: string }

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-ink-100 bg-white p-4">
      <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
      <dl className="mt-3 space-y-2.5 text-sm">{children}</dl>
    </section>
  )
}

function Row({ label, children, mono }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-ink-500">{label}</dt>
      <dd className={`min-w-0 break-all text-right font-medium text-ink-900 ${mono ? 'font-mono text-xs' : ''}`}>
        {children || '—'}
      </dd>
    </div>
  )
}

type Props = {
  transactionId: string | null
  onClose: () => void
  onRefund: (transaction: TransactionDetail) => void
}

export default function TransactionDetailsDialog({ transactionId, onClose, onRefund }: Props) {
  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!transactionId) return
    let cancelled = false

    getTransactionDetail(transactionId)
      .then(({ transaction }) => !cancelled && setResult({ id: transactionId, data: transaction }))
      .catch((e: unknown) => {
        if (!cancelled) {
          setResult({ id: transactionId, error: e instanceof Error ? e.message : 'Could not load this transaction.' })
        }
      })

    return () => {
      cancelled = true
    }
  }, [transactionId, attempt])

  const current = transactionId && result?.id === transactionId ? result : null
  const t = current?.data
  const loading = Boolean(transactionId && !current)

  return (
    <Dialog open={Boolean(transactionId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg">Transaction details</DialogTitle>
          <DialogDescription>
            {t ? `${t.transactionId} · ${formatDateTime(t.createdAt)}` : 'Loading payment information...'}
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="space-y-3" role="status" aria-live="polite">
            <Skeleton className="h-16 w-full" />
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-36" />)}
            </div>
            <span className="sr-only">Loading transaction...</span>
          </div>
        )}

        {current?.error && (
          <div className="flex flex-col items-center py-10 text-center">
            <CircleAlertIcon className="h-8 w-8 text-rose-600" aria-hidden />
            <p className="mt-2 text-sm text-ink-500">{current.error}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => {
                setResult(null)
                setAttempt((n) => n + 1)
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {t && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ink-50 p-4">
              <div>
                <p className="text-xs text-ink-500">Total amount</p>
                <p className="font-heading text-2xl font-bold tabular-nums text-ink-900">{formatMoney(t.amount)}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Section title="Transaction">
                <Row label="Transaction ID" mono>{t.transactionId}</Row>
                <Row label="Payment intent" mono>{t.gateway.paymentIntentId ?? ''}</Row>
                <Row label="Checkout session" mono>{t.gateway.sessionId ?? ''}</Row>
                <Row label="Charge" mono>{t.stripe.chargeId ?? ''}</Row>
                <Row label="Method">Stripe</Row>
                <Row label="Created">{formatDateTime(t.createdAt)}</Row>
                <Row label="Paid at">{formatDateTime(t.paidAt)}</Row>
              </Section>

              <Section title="Amount">
                <Row label="Subtotal">{formatMoney(t.subtotal)}</Row>
                <Row label="Platform fee">{formatMoney(t.platformFee)}</Row>
                <Row label="Shipping fee">{formatMoney(t.shippingFee)}</Row>
                <div className="flex items-center justify-between gap-4 border-t border-ink-100 pt-2.5">
                  <dt className="font-semibold text-ink-900">Total</dt>
                  <dd className="font-bold tabular-nums text-ink-900">{formatMoney(t.amount)}</dd>
                </div>
                {t.refund && <Row label="Refunded">{formatMoney(t.refund.amount)}</Row>}
              </Section>

              <Section title="Buyer">
                <Row label="Name">{t.buyer.name}</Row>
                <Row label="Email">{t.buyer.email ?? ''}</Row>
                <Row label="Phone">{t.buyer.phone ?? t.delivery?.phone ?? ''}</Row>
              </Section>

              <Section title="Seller">
                <Row label="Name">{t.seller.name}</Row>
                <Row label="Email">{t.seller.email ?? ''}</Row>
              </Section>

              <Section title="Product & order">
                <Row label="Product">{t.productName}</Row>
                <Row label="Order ID" mono>{t.orderId}</Row>
                <Row label="Order status"><span className="capitalize">{t.orderStatus}</span></Row>
                <Row label="Delivery to">
                  {[t.delivery?.area, t.delivery?.district, t.delivery?.division].filter(Boolean).join(', ')}
                </Row>
              </Section>

              <Section title="Gateway response">
                <Row label="Stripe status"><span className="capitalize">{t.stripe.paymentIntentStatus?.replace(/_/g, ' ') ?? ''}</span></Row>
                <Row label="Card">
                  {t.stripe.card ? (
                    <span className="capitalize">
                      {t.stripe.card.brand} •••• {t.stripe.card.last4} ({t.stripe.card.expMonth}/{t.stripe.card.expYear})
                    </span>
                  ) : (
                    ''
                  )}
                </Row>
                <Row label="Outcome">{t.stripe.outcome?.message ?? t.stripe.failureMessage ?? ''}</Row>
                <Row label="Network">{t.stripe.outcome?.networkStatus?.replace(/_/g, ' ') ?? ''}</Row>
                {!t.stripe.available && (
                  <p className="text-xs text-ink-500">Stripe details are unavailable for this payment.</p>
                )}
              </Section>
            </div>

            {(t.refund || t.stripe.refunds.length > 0) && (
              <Section title="Refund">
                {t.refund && (
                  <>
                    <Row label="Refund amount">{formatMoney(t.refund.amount)}</Row>
                    <Row label="Refund status"><span className="capitalize">{t.refund.status ?? ''}</span></Row>
                    <Row label="Refund date">{formatDateTime(t.refund.refundedAt)}</Row>
                    <Row label="Refund reference" mono>{t.refund.refundId ?? ''}</Row>
                    <Row label="Reason">{t.refund.reason ?? ''}</Row>
                  </>
                )}
                {t.stripe.refunds.map((r) => (
                  <Row key={r.id} label={formatDateTime(r.createdAt)} mono>
                    {r.id} · {formatMoney(r.amount)} · {r.status}
                  </Row>
                ))}
              </Section>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-ink-100 pt-4 sm:flex-row sm:justify-end">
              <Button render={<Link href="/dashboard/admin/orders" />} variant="outline">
                <ShoppingBagIcon className="h-4 w-4" aria-hidden />
                View related orders
              </Button>
              <Button render={<Link href={`/browse-listings/${t.listingId}`} />} variant="outline">
                <ExternalLinkIcon className="h-4 w-4" aria-hidden />
                View listing
              </Button>
              {t.stripe.receiptUrl && (
                <Button render={<a href={t.stripe.receiptUrl} target="_blank" rel="noopener noreferrer" />} variant="outline">
                  <ReceiptIcon className="h-4 w-4" aria-hidden />
                  Receipt
                </Button>
              )}
              {t.canRefund && (
                <Button type="button" variant="destructive" onClick={() => onRefund(t)}>
                  <RotateCcwIcon className="h-4 w-4" aria-hidden />
                  Process Refund
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}