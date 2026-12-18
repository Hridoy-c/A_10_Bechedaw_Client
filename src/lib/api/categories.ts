import { requestApp } from '@/lib/api/client'

export type ActiveCategory = {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
}

type CategoriesResponse = {
  data: ActiveCategory[]
}

export async function getActiveCategories(): Promise<CategoriesResponse> {
  const response = await requestApp<CategoriesResponse>('/categories/active')

  return {
    data: Array.isArray(response?.data) ? response.data : [],
  }
}