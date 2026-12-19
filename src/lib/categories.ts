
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

const loadListings = cache(async () => {
  try {
    return await getPublicListings()
  } catch (error) {
    console.error('Failed to load public listings:', error)
    return { data: [] }
  }
})

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const [categoryResponse, listingResponse] = await Promise.all([
      getActiveCategories(),
      loadListings(),
    ])

    const categories = categoryResponse?.data ?? []
    const listings = listingResponse?.data ?? []

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? undefined,
      image: category.image ?? undefined,
      approvedCount: listings.filter(
        (listing) =>
          listing.category?.toLowerCase() === category.name.toLowerCase(),
      ).length,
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
    const { data } = await loadListings()

    return (data ?? [])
      .filter(
        (listing) =>
          listing.category?.toLowerCase() === category.name.toLowerCase(),
      )
      .map(toBrowseListing)
  } catch (error) {
    console.error('Failed to load category listings:', error)
    return []
  }
}
