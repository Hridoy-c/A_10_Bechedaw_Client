import { mockListings } from '@/components/public/browse-listings/mockListings'

export type Category = {
  id: string | number
  name: string
  slug: string
  description?: string
  image?: string
  approvedCount?: number
}

const DUMMY = [
  { name: 'Electronics', slug: 'electronics', description: 'Phones, laptops and gadgets ready for a new owner.' },
  { name: 'Furniture', slug: 'furniture', description: 'Sofas, tables and shelves for every room.' },
  { name: 'Vehicles', slug: 'vehicles', description: 'Used motorbikes, cars and bicycles.' },
  { name: 'Books', slug: 'books', description: 'Novels, textbooks and study guides.' },
  { name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories in good condition.' },
  { name: 'Home Appliances', slug: 'home-appliances', description: 'Refrigerators, ovens and other home essentials.' },
]

const categories: Category[] = DUMMY.map((c, i) => ({
  ...c,
  id: i + 1,
  image: `/categories/${c.slug}.jpg`,
  approvedCount: mockListings.filter((l) => l.category === c.name).length,
}))

export async function getCategories() {
  return categories
}

export async function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug) ?? null
}

export async function getApprovedListings(slug: string) {
  const category = await getCategory(slug)
  return mockListings.filter((l) => l.category === category?.name)
}