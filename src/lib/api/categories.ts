import { requestApp } from '@/lib/api/client'

export type Category = {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  active: boolean
  listingCount?: number
  createdAt: string | null
  updatedAt: string | null
}

export type ActiveCategory = Category

export type CategoryPayload = {
  name: string
  description?: string
  image?: string | null
  active?: boolean
}

export function getActiveCategories() {
  return requestApp<{ data: ActiveCategory[] }>('/categories/active')
}

export function getAllCategories() {
  return requestApp<{ data: Category[] }>('/categories')
}

export function createCategory(payload: CategoryPayload) {
  return requestApp<{ category: Category }>('/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateCategory(id: string, payload: CategoryPayload) {
  return requestApp<{ category: Category }>(
    `/categories/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
}

export function activateCategory(id: string) {
  return requestApp(`/categories/${encodeURIComponent(id)}/activate`, {
    method: 'PATCH',
  })
}



export function deactivateCategory(id: string) {
  return requestApp(`/categories/${encodeURIComponent(id)}/deactivate`, {
    method: 'PATCH',
  })
}

export function deleteCategory(id: string) {
  return requestApp(`/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}