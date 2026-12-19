export type Listing = {
  id: number | string
  title: string
  description: string
  price: number
  category: string
  condition: string
  location: string
  views: number
  postedAt: string
  image?: string
}

export type Filters = {
  query: string
  category: string
  condition: string
  minPrice: string
  maxPrice: string
  location: string
  sort: string
}

export type SetFilter = (key: keyof Filters, value: string) => void