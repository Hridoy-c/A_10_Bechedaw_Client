import { mockListings } from '@/components/public/browse-listings/mockListings'
import type {
  ListingDetail,
  ListingReview,
  ListingSeller,
  ListingSpec,
  ListingStatus,
  RelatedListing,
} from '@/components/public/listing-details/types'

/**
 * Demo data. No public listing-details endpoint exists yet (the API's /listings routes are
 * seller-only), so details are built from the browse page's mockListings plus the demo extras
 * below. When a public endpoint is ready, replace the body of getListingDetail /
 * getRelatedListings with a fetch and keep the return types.
 */

const SELLERS: Record<string, ListingSeller> = {
  tanvir: { id: 'seller-1', name: 'Tanvir Hasan', image: null, rating: 4.8, reviewCount: 32, verified: true, memberSince: '2023-03-12' },
  nadia: { id: 'seller-2', name: 'Nadia Rahman', image: null, rating: 4.9, reviewCount: 58, verified: true, memberSince: '2022-08-04' },
  farhan: { id: 'seller-3', name: 'Farhan Karim', image: null, rating: 4.5, reviewCount: 17, verified: false, memberSince: '2024-05-20' },
  sadia: { id: 'seller-4', name: 'Sadia Chowdhury', image: null, rating: 4.7, reviewCount: 24, verified: true, memberSince: '2023-11-02' },
  arif: { id: 'seller-5', name: 'Arif Mahmud', image: null, rating: 4.2, reviewCount: 9, verified: false, memberSince: '2025-01-15' },
}

type Extra = {
  brand?: string
  model?: string
  seller: keyof typeof SELLERS
  status?: ListingStatus
  images?: string[]
  attributes?: ListingSpec[]
  reviews?: ListingReview[]
}

const EXTRAS: Record<number, Extra> = {
  1: {
    brand: 'Samsung',
    model: 'Galaxy S21',
    seller: 'tanvir',
    images: ['/images/categories/phones.jpg'],
    attributes: [
      { label: 'Storage', value: '128 GB' },
      { label: 'Color', value: 'Phantom Grey' },
      { label: 'Included', value: 'Original charger and box' },
    ],
    reviews: [
      { id: 'r1', author: 'Rafi Ahmed', rating: 5, comment: 'Phone was exactly as described. Battery health is great and the seller was very responsive.', date: '2026-11-28' },
      { id: 'r2', author: 'Mim Akter', rating: 4, comment: 'Smooth deal. Small mark on the frame that was not in the photos, but nothing serious.', date: '2026-11-02' },
    ],
  },
  2: {
    seller: 'farhan',
    images: ['/images/categories/furniture.jpg'],
    attributes: [
      { label: 'Material', value: 'Solid teak' },
      { label: 'Seating', value: '3 seats' },
    ],
  },
  3: {
    brand: 'Honda',
    model: 'CB Hornet 160R',
    seller: 'arif',
    attributes: [
      { label: 'Year', value: '2019' },
      { label: 'Mileage', value: '24,000 km' },
      { label: 'Papers', value: 'Up to date' },
    ],
    reviews: [
      { id: 'r3', author: 'Sabbir Hossain', rating: 4, comment: 'Bike runs well and the papers were all clean. Fair price for the condition.', date: '2026-10-19' },
      { id: 'r4', author: 'Imran Khan', rating: 5, comment: 'Honest seller. Allowed a full inspection before payment.', date: '2026-09-30' },
    ],
  },
  4: {
    seller: 'arif',
    images: ['/images/categories/books.jpg'],
    attributes: [
      { label: 'Titles', value: '10 novels' },
      { label: 'Language', value: 'Bangla' },
    ],
  },
  5: {
    seller: 'nadia',
    images: ['/images/categories/fashion.jpg'],
    attributes: [
      { label: 'Size', value: 'L' },
      { label: 'Material', value: 'Genuine leather' },
    ],
  },
  6: {
    brand: 'Walton',
    seller: 'farhan',
    attributes: [
      { label: 'Capacity', value: '240 L' },
      { label: 'Warranty', value: '3-month shop warranty' },
    ],
  },
  7: {
    brand: 'Dell',
    model: 'Latitude 7490',
    seller: 'nadia',
    images: ['/images/categories/laptops.jpg'],
    attributes: [
      { label: 'Processor', value: 'Core i5, 8th gen' },
      { label: 'RAM', value: '16 GB' },
      { label: 'Storage', value: '256 GB SSD' },
    ],
    reviews: [
      { id: 'r5', author: 'Tasnim Jahan', rating: 5, comment: 'Fresh battery and clean install as promised. Great for office work.', date: '2026-12-01' },
      { id: 'r6', author: 'Nabil Chowdhury', rating: 5, comment: 'Packed well and arrived on time. Very happy with it.', date: '2026-11-15' },
    ],
  },
  8: {
    seller: 'sadia',
    status: 'sold',
    images: ['/images/categories/furniture.jpg'],
    attributes: [
      { label: 'Material', value: 'Engineered wood' },
      { label: 'Includes', value: 'Bookshelf and original screws' },
    ],
  },
  9: {
    brand: 'Yamaha',
    model: 'FZ-S V3',
    seller: 'tanvir',
    attributes: [
      { label: 'Year', value: '2022' },
      { label: 'Mileage', value: '9,500 km' },
      { label: 'Color', value: 'Matte blue' },
      { label: 'ABS', value: 'Yes' },
    ],
  },
  10: {
    seller: 'arif',
    images: ['/images/categories/books.jpg'],
    attributes: [
      { label: 'Edition', value: '2026' },
      { label: 'Includes', value: 'Model test papers' },
    ],
  },
  11: {
    seller: 'sadia',
    attributes: [
      { label: 'Type', value: 'Jamdani saree' },
      { label: 'Includes', value: 'Matching blouse piece' },
      { label: 'Tags', value: 'Attached' },
    ],
  },
  12: {
    brand: 'Panasonic',
    seller: 'farhan',
    status: 'unavailable',
    attributes: [
      { label: 'Capacity', value: '25 L' },
      { label: 'Features', value: 'Grill function' },
    ],
  },
}

const DEFAULT_EXTRA: Extra = { seller: 'arif' }

export async function getListingDetail(id: string): Promise<ListingDetail | null> {
  const numericId = Number(id)
  if (!Number.isInteger(numericId)) return null

  const base = mockListings.find((item) => item.id === numericId)
  if (!base) return null

  const extra = EXTRAS[base.id] ?? DEFAULT_EXTRA

  const specs: ListingSpec[] = [
    ...(extra.brand ? [{ label: 'Brand', value: extra.brand }] : []),
    ...(extra.model ? [{ label: 'Model', value: extra.model }] : []),
    { label: 'Category', value: base.category },
    { label: 'Condition', value: base.condition },
    { label: 'Location', value: base.location },
    ...(extra.attributes ?? []),
  ]

  return {
    id: base.id,
    title: base.title,
    description: base.description,
    price: base.price,
    category: base.category,
    condition: base.condition,
    brand: extra.brand ?? null,
    model: extra.model ?? null,
    location: base.location,
    postedAt: base.postedAt,
    views: base.views,
    status: extra.status ?? 'available',
    images: extra.images ?? [],
    specs,
    seller: SELLERS[extra.seller],
    reviews: extra.reviews ?? [],
  }
}

export async function getRelatedListings(listing: ListingDetail, limit = 4): Promise<RelatedListing[]> {
  return mockListings
    .filter((item) => item.category === listing.category && item.id !== listing.id)
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
    .slice(0, limit)
    .map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      category: item.category,
      condition: item.condition,
      image: EXTRAS[item.id]?.images?.[0] ?? null,
    }))
}