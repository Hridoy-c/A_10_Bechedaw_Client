export type ProfileFormValues = {
  name: string
  phone: string
  address: string
  businessName: string
  businessDescription: string
  image: string[]
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>

export function validateProfileForm(values: ProfileFormValues): ProfileFormErrors {
  const errors: ProfileFormErrors = {}

  const name = values.name.trim()
  if (name.length < 2) errors.name = 'Enter your name.'
  else if (name.length > 80) errors.name = 'Name must be 80 characters or fewer.'

  if (values.phone.trim().length > 30) errors.phone = 'Phone number must be 30 characters or fewer.'
  if (values.address.trim().length > 200) errors.address = 'Address must be 200 characters or fewer.'
  if (values.businessName.trim().length > 120) {
    errors.businessName = 'Business name must be 120 characters or fewer.'
  }
  if (values.businessDescription.trim().length > 1000) {
    errors.businessDescription = 'Business description must be 1000 characters or fewer.'
  }
  if (values.image.length > 1) errors.image = 'Choose only one profile image.'

  return errors
}
