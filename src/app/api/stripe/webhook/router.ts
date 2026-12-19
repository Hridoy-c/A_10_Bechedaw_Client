import { NextResponse } from 'next/server'
import type Stripe from 'stripe'

import { stripe } from '@/lib/strips'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  const signature = req.headers.get('stripe-signature')
  const secret = process.env.STRIPE_WEBHOOK_SECRET

  if (!signature || !secret) {
    return NextResponse.json({ error: 'Webhook not configured.' }, { status: 400 })
  }

  // Signature check needs the RAW body, so use text(), not json().
  const body = await req.text()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret)
  } catch (err) {
    console.error('[stripe webhook] bad signature', err)
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.payment_status !== 'paid') break

        const m = session.metadata ?? {}

        // TODO: save the order and mark the listing as sold.
        // Call your Express API here (it must accept a server-to-server secret,
        // because a webhook has no logged-in user / JWT). Example:
        //
        // await fetch(`${process.env.API_URL}/api/internal/orders`, {
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json',
        //     'x-internal-secret': process.env.INTERNAL_API_SECRET!,
        //   },
        //   body: JSON.stringify({
        //     stripeSessionId: session.id,   // use as unique key => idempotent
        //     paymentIntent: session.payment_intent,
        //     amountTotal: session.amount_total,
        //     currency: session.currency,
        //     listingId: m.listingId,
        //     buyerId: m.buyerId,
        //     sellerId: m.sellerId,
        //     delivery: {
        //       fullName: m.fullName, phone: m.phone, division: m.division,
        //       district: m.district, area: m.area, address: m.address,
        //       instructions: m.instructions,
        //     },
        //   }),
        // })

        console.log('[stripe webhook] paid order for listing', m.listingId, 'buyer', m.buyerId)
        break
      }

      case 'checkout.session.expired':
      case 'checkout.session.async_payment_failed':
        // Nothing was charged. Optionally release any reservation here.
        break

      default:
        break
    }
  } catch (err) {
    console.error('[stripe webhook] handler failed', err)
    // 500 makes Stripe retry later.
    return NextResponse.json({ error: 'Handler failed.' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}