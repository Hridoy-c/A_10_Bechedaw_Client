import { requestApp } from '@/lib/api/client'
import { conditionLabel } from '@/lib/api/public-listings'

export type HomeListing = {
  id: string
  title: string
  price: number
  category: string
  categoryId: string
  condition: string
  location: string
  views: number
  isFeatured: boolean
  createdAt: string | null
  image: string | null
}

export type HomeCategory = {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  listingCount: number
}

export type HomeSeller = {
  id: string
  name: string
  image: string | null
  city: string
  specialty: string
  activeListings: number
  rating: number | null
  reviewCount: number
}

export type HomeTestimonial = {
  id: string
  author: string
  authorImage: string | null
  rating: number
  comment: string
  date: string | null
  productName: string | null
  productImage: string | null
}

export type HomeData = {
  stats: { listings: number; categories: number; sellers: number; delivered: number }
  categories: HomeCategory[]
  featured: HomeListing[]
  recent: HomeListing[]
  popular: HomeListing | null
  budget: { under5k: number; under20k: number; under50k: number }
  sellers: HomeSeller[]
  testimonials: HomeTestimonial[]
}

export const EMPTY_HOME: HomeData = {
  stats: { listings: 0, categories: 0, sellers: 0, delivered: 0 },
  categories: [],
  featured: [],
  recent: [],
  popular: null,
  budget: { under5k: 0, under20k: 0, under50k: 0 },
  sellers: [],
  testimonials: [],
}

/** One request for the whole home page. Falls back to empty data if the API is down. */
export async function getHomeData(): Promise<HomeData> {
  try {
    return await requestApp<HomeData>('/public/home')
  } catch (error) {
    console.error('Failed to load home data:', error)
    return EMPTY_HOME
  }
}

export { conditionLabel }