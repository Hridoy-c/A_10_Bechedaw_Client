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

const loadListings = cache(() => getPublicListings())

export const getCategories = cache(async (): Promise<Category[]> => {
  const [{ data: categories }, { data: listings }] = await Promise.all([
    getActiveCategories(),
    loadListings(),
  ])

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description ?? undefined,
    image: category.image ?? undefined,
    approvedCount: listings.filter((listing) => listing.category === category.name).length,
  }))
})

export async function getCategory(slug: string) {
  return (await getCategories()).find((category) => category.slug === slug) ?? null
}

export async function getApprovedListings(slug: string) {
  const category = await getCategory(slug)
  if (!category) return []

  const { data } = await loadListings()
  return data.filter((listing) => listing.category === category.name).map(toBrowseListing)
}