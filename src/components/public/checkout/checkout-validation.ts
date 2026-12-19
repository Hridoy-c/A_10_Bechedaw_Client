import { BD_LOCATIONS } from '@/lib/data/bd-locations'

export type PaymentMethod = 'stripe'

export type CheckoutValues = {
  fullName: string
  email: string
  phone: string
  division: string
  district: string
  area: string
  address: string
  instructions: string
  paymentMethod: PaymentMethod
}

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const BD_PHONE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/

export const cleanPhone = (value: string) => value.replace(/[\s-]/g, '')

export function validateCheckout(values: CheckoutValues): CheckoutErrors {
  const errors: CheckoutErrors = {}

  const name = values.fullName.trim()
  if (name.length < 2) errors.fullName = 'Enter your full name.'
  else if (name.length > 80) errors.fullName = 'Name must be 80 characters or fewer.'

  const email = values.email.trim()
  if (!email) errors.email = 'Enter your email address.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email, such as you@example.com.'

  if (!values.phone.trim()) errors.phone = 'Enter your phone number.'
  else if (!BD_PHONE_PATTERN.test(cleanPhone(values.phone))) {
    errors.phone = 'Enter a valid Bangladeshi mobile number, e.g. 01712345678.'
  }

  if (!values.division) errors.division = 'Select your division.'

  if (!values.district) errors.district = 'Select your district.'
  else if (!BD_LOCATIONS[values.division]?.includes(values.district)) {
    errors.district = 'Select a district from the chosen division.'
  }

  const area = values.area.trim()
  if (area.length < 2) errors.area = 'Enter your area or city.'
  else if (area.length > 80) errors.area = 'Area must be 80 characters or fewer.'

  const address = values.address.trim()
  if (address.length < 10) errors.address = 'Enter your full delivery address (at least 10 characters).'
  else if (address.length > 200) errors.address = 'Address must be 200 characters or fewer.'

  if (values.instructions.trim().length > 300) {
    errors.instructions = 'Instructions must be 300 characters or fewer.'
  }

  return errors
}