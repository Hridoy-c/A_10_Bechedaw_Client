import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { validateCheckout, cleanPhone, type CheckoutValues } from '@/components/public/checkout/checkout-validation'
import { auth } from '@/lib/auth'
import { getListingDetail } from '@/lib/data/listing-details'
import { stripe } from '@/lib/strips'

const CURRENCY = (process.env.STRIPE_CURRENCY ?? 'bdt').toLowerCase()

type Body = {
  listingId?: string
  delivery?: Partial<Record<keyof CheckoutValues, string | null>>
}

export async function POST(req: Request) {
  try {
    const h = await headers()
    const session = await auth.api.getSession({ headers: h })
    if (!session) {
      return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 })
    }

    const user = session.user as { id: string; role?: string; banned?: boolean }
    if (user.role === 'admin' || user.banned) {
      return NextResponse.json({ error: 'This account cannot place orders.' }, { status: 403 })
    }

    const { listingId, delivery } = (await req.json()) as Body
    if (!listingId || !delivery) {
      return NextResponse.json({ error: 'Missing order details.' }, { status: 400 })
    }

    // Re-validate on the server. Never trust the browser.
    const values: CheckoutValues = {
      fullName: delivery.fullName ?? '',
      email: delivery.email ?? '',
      phone: delivery.phone ?? '',
      division: delivery.division ?? '',
      district: delivery.district ?? '',
      area: delivery.area ?? '',
      address: delivery.address ?? '',
      instructions: delivery.instructions ?? '',
      paymentMethod: 'stripe',
    }
    if (Object.keys(validateCheckout(values)).length > 0) {
      return NextResponse.json({ error: 'Delivery details are invalid.' }, { status: 400 })
    }

    // Price always comes from the server, never from the client.
    const result = await getListingDetail(listingId)
    if (!result) {
      return NextResponse.json({ error: 'Listing not found.' }, { status: 404 })
    }
    const { listing } = result

    if (listing.status !== 'available') {
      return NextResponse.json({ error: 'This item is no longer available.' }, { status: 409 })
    }
    if (listing.seller.id === user.id) {
      return NextResponse.json({ error: "You can't buy your own listing." }, { status: 400 })
    }

    const origin = h.get('origin') ?? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const image = listing.images.find((src) => src.startsWith('https://'))

    const checkout = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: values.email.trim(),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: Math.round(listing.price * 100),
            product_data: {
              name: listing.title,
              ...(image ? { images: [image] } : {}),
            },
          },
        },
      ],
      // Stripe metadata: max 50 keys, 500 chars per value.
      metadata: {
        listingId: listing.id,
        buyerId: user.id,
        sellerId: listing.seller.id,
        fullName: values.fullName.trim(),
        phone: cleanPhone(values.phone),
        division: values.division,
        district: values.district,
        area: values.area.trim(),
        address: values.address.trim(),
        instructions: values.instructions.trim(),
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/${listing.id}?canceled=true`,
    })

    if (!checkout.url) {
      return NextResponse.json({ error: 'Stripe did not return a payment link.' }, { status: 502 })
    }

    return NextResponse.json({ url: checkout.url })
  } catch (err) {
    console.error('[checkout_sessions]', err)
    const message = err instanceof Error ? err.message : 'Could not start checkout.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}