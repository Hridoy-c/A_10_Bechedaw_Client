// GET requests only. Changes (approve / reject / suspend ...) live in lib/actions/sellers.ts.
import type {
  SellerDetailsDto,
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

export const getAllSellers = () => request<Page<SellerDto>>('/sellers?limit=500')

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
