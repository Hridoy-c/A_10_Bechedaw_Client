// GET requests only. Changes (approve / reject / suspend ...) live in lib/actions/sellers.ts.
import type {
  SellerApplicationDto,
  SellerDetailsDto,
  SellerDisplayStatus,
  SellerDto,
  SellerListing,
  SellerSale,
} from '@/components/dashboard/admin/manage-sellers/types'

import { request } from './client'

interface Page<T> {
  data: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface SellerQuery {
  search?: string
  status?: SellerDisplayStatus | 'All'
  joinedFrom?: string
  joinedTo?: string
  page?: number
  limit?: number
}

export type SellerStats = {
  total: number
  pending: number
  approved: number
  rejected: number
  suspended: number
  banned: number
}

function sellerQueryString(query: SellerQuery = {}) {
  const params = new URLSearchParams()
  const values: Record<string, string | number | undefined> = {
    search: query.search?.trim() || undefined,
    status: query.status && query.status !== 'All' ? query.status : undefined,
    joinedFrom: query.joinedFrom || undefined,
    joinedTo: query.joinedTo || undefined,
    page: query.page,
    limit: query.limit,
  }

  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  })

  const text = params.toString()
  return text ? `?${text}` : ''
}

export function getAllSellers(query: SellerQuery = {}) {
  return request<Page<SellerDto>>(`/sellers${sellerQueryString(query)}`)
}

/** Admin dashboard totals, independent of the current page and filters. */
export const getSellerStats = () => request<SellerStats>('/sellers/stats')

/** Admin-only application detail; document links are short-lived signed URLs. */
export function getAdminSellerApplication(id: string) {
  return request<{ application: SellerApplicationDto }>(
    `/sellers/${encodeURIComponent(id)}/application`,
  )
}

/** A seller's listings and sales, for the details dialog. */
export async function getSellerDetails(id: string): Promise<SellerDetailsDto> {
  const key = encodeURIComponent(id)
  const [listings, sales] = await Promise.all([
    request<Page<SellerListing>>(`/sellers/${key}/listings?limit=50`),
    request<Page<SellerSale> & { revenue: number }>(`/sellers/${key}/sales?limit=50`),
  ])

  return {
    listingsCount: listings.total,
    listings: listings.data,
    salesCount: sales.total,
    revenue: sales.revenue,
    sales: sales.data,
  }
}
