import { cache } from 'react'

import { getActiveCategories } from '@/lib/api/categories'
import { getPublicListings, toBrowseListing } from '@/lib/api/public-listings'

export type Category = {
  id: string | number
  name: string
  slug: string
  description?: string
  image?: string
  approvedCount?: number
}

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const categoryResponse = await getActiveCategories()
    const categories = categoryResponse?.data ?? []

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? undefined,
      image: category.image ?? undefined,
      approvedCount: category.listingCount ?? 0,
    }))
  } catch (error) {
    console.error('Failed to load categories:', error)
    return []
  }
})

export async function getCategory(slug: string) {
  const categories = await getCategories()

  return (
    categories.find(
      (category) => category.slug.toLowerCase() === slug.toLowerCase(),
    ) ?? null
  )
}

export async function getApprovedListings(slug: string) {
  const category = await getCategory(slug)

  if (!category) return []

  try {
    const { data } = await getPublicListings({ category: slug, limit: 500 })

    return (data ?? []).map(toBrowseListing)
  } catch (error) {
    console.error('Failed to load category listings:', error)
    return []
  }
}
