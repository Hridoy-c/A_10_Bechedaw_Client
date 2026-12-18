export type BuyerProfileValues = {
  name: string
  phone: string
  address: string
  city: string
}

export type BuyerProfileErrors = Partial<Record<keyof BuyerProfileValues, string>>

export function validateBuyerProfile(values: BuyerProfileValues): BuyerProfileErrors {
  const errors: BuyerProfileErrors = {}

  const name = values.name.trim()
  if (name.length < 2) errors.name = 'Enter your full name.'
  else if (name.length > 80) errors.name = 'Name must be 80 characters or fewer.'

  const phone = values.phone.trim()
  if (phone && !/^\+?[0-9\s-]{7,20}$/.test(phone)) {
    errors.phone = 'Enter a valid phone number (7–20 digits).'
  }

  if (values.address.trim().length > 200) {
    errors.address = 'Address must be 200 characters or fewer.'
  }
  if (values.city.trim().length > 80) {
    errors.city = 'City must be 80 characters or fewer.'
  }

  return errors
}

export type PasswordValues = {
  current: string
  next: string
  confirm: string
}

export type PasswordErrors = Partial<Record<keyof PasswordValues, string>>

export function validatePasswordForm(values: PasswordValues): PasswordErrors {
  const errors: PasswordErrors = {}

  if (!values.current) errors.current = 'Enter your current password.'

  if (values.next.length < 8) {
    errors.next = 'New password must be at least 8 characters.'
  } else if (values.next.length > 128) {
    errors.next = 'New password is too long.'
  } else if (!/[a-z]/.test(values.next) || !/[A-Z]/.test(values.next) || !/[0-9]/.test(values.next)) {
    errors.next = 'Use uppercase, lowercase and a number.'
  } else if (values.next === values.current) {
    errors.next = 'New password must be different from the current one.'
  }

  if (!values.confirm) errors.confirm = 'Confirm your new password.'
  else if (values.confirm !== values.next) errors.confirm = 'Passwords do not match.'

  return errors
}