import type { ListingCondition } from '@/lib/api/listings'

export type ListingFormValues = {
  title: string
  description: string
  categoryId: string
  condition: ListingCondition | ''
  price: string
  location: string
  images: string[]
}

export type ListingFormErrors = Partial<Record<keyof ListingFormValues, string>>

const CONDITIONS: readonly ListingCondition[] = ['new', 'like-new', 'used', 'refurbished']

export function validateListingForm(values: ListingFormValues): ListingFormErrors {
  const errors: ListingFormErrors = {}

  const title = values.title.trim()
  if (title.length < 5) errors.title = 'Enter a title of at least 5 characters.'
  else if (title.length > 120) errors.title = 'Title must be 120 characters or fewer.'

  const description = values.description.trim()
  if (description.length < 20) errors.description = 'Describe the item in at least 20 characters.'
  else if (description.length > 2000) errors.description = 'Description must be 2000 characters or fewer.'

  if (!values.categoryId) errors.categoryId = 'Choose a category.'

  if (!values.condition || !CONDITIONS.includes(values.condition)) {
    errors.condition = 'Choose a condition.'
  }

  const price = Number(values.price)
  if (!values.price.trim() || !Number.isFinite(price) || price < 0.01) {
    errors.price = 'Enter a price of at least 0.01.'
  } else if (price > 100_000_000) {
    errors.price = 'Price must be 100000000 or less.'
  }

  const location = values.location.trim()
  if (location.length < 2) errors.location = 'Enter a location.'
  else if (location.length > 120) errors.location = 'Location must be 120 characters or fewer.'

  if (values.images.length < 1) errors.images = 'Add at least one product image.'
  else if (values.images.length > 5) errors.images = 'You can add up to 5 images.'

  return errors
}
