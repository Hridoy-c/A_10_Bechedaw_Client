import { requestApp } from '@/lib/api/client'

export type AdminCategory = {
  id: string
  name: string
  slug: string
  description: string
  image: string
  isActive: boolean
  listingCount: number
  createdAt: string | null
}

export type AdminListing = {
  id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  categoryName: string
  condition: string
  location: string
  sellerId: string
  seller: {
    name: string
    email: string
    businessName: string
  } | null
  status: string
  rejectionReason: string | null
  isFeatured: boolean
  views: number
  createdAt: string | null
}

export type AdminPage<T> = {
  data: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type AdminQuery = {
  search?: string
  status?: string
  categoryId?: string
  sellerId?: string
  sort?: string
  page?: number
  limit?: number
}

function makeQuery(query: AdminQuery) {
  const params = new URLSearchParams()

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      params.set(key, String(value))
    }
  })

  return params.toString()
}

// ---------- Categories ----------

export const getAdminCategories = (query: AdminQuery = {}) =>
  requestApp<AdminPage<AdminCategory>>(`/admin/categories?${makeQuery(query)}`)

export const createAdminCategory = (payload: {
  name: string
  description: string
  image: string
}) =>
  requestApp<{ category: AdminCategory }>('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateAdminCategory = (
  id: string,
  payload: {
    name: string
    description: string
    image: string
  },
) =>
  requestApp<{ category: AdminCategory }>(`/admin/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

export const toggleAdminCategory = (id: string, active: boolean) =>
  requestApp(`/admin/categories/${id}/${active ? 'activate' : 'deactivate'}`, {
    method: 'PATCH',
  })

export const deleteAdminCategory = (id: string) =>
  requestApp(`/admin/categories/${id}`, {
    method: 'DELETE',
  })

// ---------- Listings ----------

export const getAdminListings = (query: AdminQuery = {}) =>
  requestApp<AdminPage<AdminListing>>(`/admin/listings?${makeQuery(query)}`)

export const updateAdminListing = (
  id: string,
  payload: { status?: string; rejectionReason?: string | null; isFeatured?: boolean },
) =>
  requestApp<{ listing: AdminListing }>(`/admin/listings/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })

export const deleteAdminListing = (id: string) =>
  requestApp(`/admin/listings/${id}`, { method: 'DELETE' })