
import { requestApp } from '@/lib/api/client'

type CheckoutPayload = {
  listingId: string
  delivery: {
    name: string
    phone: string
    address: string
    city?: string
    postalCode?: string
    note?: string
  }
}

type CheckoutResponse = {
  orderId: string
  sessionId: string
  checkoutUrl?: string | null
  url?: string | null
}

/**
 * Create a Stripe Checkout Session through the Express API.
 *
 * Backend returns checkoutUrl.
 * Frontend checkout-form.tsx expects url.
 * This function normalizes the response.
 */
export async function createCheckoutSession(
  payload: CheckoutPayload,
): Promise<{ orderId: string; sessionId: string; url: string }> {
  const response = await requestApp<CheckoutResponse>(
    '/payments/checkout-session',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )

  const url = response.checkoutUrl || response.url

  if (!url) {
    throw new Error(
      'Backend did not return a Stripe Checkout URL.',
    )
  }

  return {
    orderId: response.orderId,
    sessionId: response.sessionId,
    url,
  }
}
