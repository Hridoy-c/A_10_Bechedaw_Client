import { Armchair, BookOpen, Car, Refrigerator, Shirt, Smartphone } from 'lucide-react'

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low–High' },
  { value: 'price-desc', label: 'Price: High–Low' },
  { value: 'views', label: 'Most Viewed' },
]

// Icon + tint used for the image placeholder of each category
export const CATEGORY_META = {
  Electronics: { icon: Smartphone, tint: 'bg-primary-100 text-primary-700' },
  Furniture: { icon: Armchair, tint: 'bg-secondary-100 text-secondary-700' },
  Vehicles: { icon: Car, tint: 'bg-ink-200 text-ink-700' },
  Books: { icon: BookOpen, tint: 'bg-violet-100 text-violet-700' },
  Fashion: { icon: Shirt, tint: 'bg-rose-100 text-rose-700' },
  'Home Appliances': { icon: Refrigerator, tint: 'bg-emerald-100 text-emerald-700' },
}
