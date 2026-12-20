import { request } from '@/lib/api/client'
import type { TransactionDetail } from '@/lib/api/transactions'

/** Full refund through Stripe. Payment status is only ever changed by the server. */
export const refundTransaction = (id: string, reason?: string) =>
  request<{ transaction: TransactionDetail }>(`/transactions/${encodeURIComponent(id)}/refund`, {
    method: 'POST',
    body: JSON.stringify({ reason: reason?.trim() || undefined }),
  })