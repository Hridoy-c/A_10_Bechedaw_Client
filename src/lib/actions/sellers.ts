// Changes only (PATCH). Reads live in lib/api/sellers.ts.
import type { SellerAction, SellerDto } from '@/components/dashboard/admin/manage-sellers/types'

import { request } from '../api/client'

/** approve | reject | suspend | reactivate | ban | unban. `reason` is only sent for reject. */
export const performSellerAction = (id: string, action: SellerAction, reason?: string) =>
  request<{ seller: SellerDto }>(`/sellers/${encodeURIComponent(id)}/${action}`, {
    method: 'PATCH',
    body: JSON.stringify(action === 'reject' && reason?.trim() ? { reason: reason.trim() } : {}),
  })
