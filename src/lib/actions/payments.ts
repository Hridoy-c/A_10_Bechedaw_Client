import { requestApp } from '@/lib/api/client'

export function createCheckoutSession(payload: {
  listingId: string
  delivery: Record<string, string | null>
}) {
  return requestApp<{ url: string }>('/payments/checkout-session', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}