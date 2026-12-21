'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle2, Clock3, Loader2, XCircle } from 'lucide-react'

import { formatPrice } from '@/components/public/listing-details/format'
import { getOrderBySession, type Order } from '@/lib/api/orders'

type View = 'loading' | 'paid' | 'pending' | 'refunded' | 'failed'

const MAX_TRIES = 10

export default function SuccessView() {
  const sessionId = useSearchParams().get('session_id')
  const [order, setOrder] = useState<Order | null>(null)
  const [view, setView] = useState<View>(sessionId ? 'loading' : 'failed')

  useEffect(() => {
    if (!sessionId) return
    let cancelled = false
    let tries = 0

    const check = async () => {
      try {
        const { order } = await getOrderBySession(sessionId)
        if (cancelled) return
        setOrder(order)

        if (order.paymentStatus === 'paid') return setView('paid')
        if (order.status === 'refunded') return setView('refunded')
        if (order.status === 'cancelled') return setView('failed')
      } catch {
        if (cancelled) return
      }

      tries += 1
      if (tries >= MAX_TRIES) return setView('pending')
      setTimeout(check, 2000)
    }

    void check()
    return () => {
      cancelled = true
    }
  }, [sessionId])

  const content = {
    loading: { Icon: Loader2, tone: 'bg-primary-50 text-primary-700', spin: true, h: 'Confirming your payment...', t: 'Please wait a moment.' },
    paid: {
      Icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600', spin: false, h: 'Payment successful',
      t: order ? `We received ${formatPrice(order.total)} for "${order.title}". The seller will arrange delivery.` : 'Thank you!',
    },
    pending: { Icon: Clock3, tone: 'bg-amber-50 text-amber-600', spin: false, h: 'Payment processing', t: 'Your payment is still being confirmed. Check your orders in a few minutes.' },
    refunded: { Icon: XCircle, tone: 'bg-rose-50 text-rose-600', spin: false, h: 'Item no longer available', t: 'Someone bought this item first, so your payment has been refunded automatically.' },
    failed: { Icon: XCircle, tone: 'bg-rose-50 text-rose-600', spin: false, h: "We couldn't verify this payment", t: 'If money was taken, contact support@bechedaw.com.' },
  }[view]

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-ink-50/60 px-4 py-16">
      <section className="w-full max-w-md rounded-2xl border border-ink-100 bg-white p-8 text-center shadow-sm">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${content.tone}`}>
          <content.Icon className={`h-7 w-7 ${content.spin ? 'animate-spin' : ''}`} aria-hidden />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink-900">{content.h}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">{content.t}</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/browse-listings" className="btn-primary">Continue shopping</Link>
          <Link href="/dashboard/buyer" className="btn-outline">Go to dashboard</Link>
        </div>
      </section>
    </main>
  )
}