export const SELLER_DOCUMENT_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]

export const MAX_SELLER_DOCUMENT_BYTES = 5 * 1024 * 1024

export const SELLER_DOCUMENT_HINT = 'PDF, PNG, JPEG or WEBP · up to 5MB'

export type SellerApplicationFormValues = {
  phone: string
  businessName: string
  businessDescription: string
  businessAddress: string
  nidNumber: string
  document: string | null
  documentName: string
  termsAccepted: boolean
}

export type SellerApplicationFormField = keyof SellerApplicationFormValues

export type SellerApplicationFormErrors = Partial<
  Record<SellerApplicationFormField, string>
>

export function isValidSellerDocument(file: Pick<File, 'type' | 'size'>) {
  return (
    SELLER_DOCUMENT_TYPES.includes(file.type) &&
    file.size > 0 &&
    file.size <= MAX_SELLER_DOCUMENT_BYTES
  )
}

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.readAsDataURL(file)
  })
}

export function validateSellerApplicationForm(
  values: SellerApplicationFormValues,
): SellerApplicationFormErrors {
  const errors: SellerApplicationFormErrors = {}

  const businessName = values.businessName.trim()
  if (!businessName) errors.businessName = 'Enter your business name.'
  else if (businessName.length < 2 || businessName.length > 120) {
    errors.businessName = 'Use 2-120 characters.'
  }

  const businessAddress = values.businessAddress.trim()
  if (!businessAddress) errors.businessAddress = 'Enter your business address.'
  else if (businessAddress.length < 5 || businessAddress.length > 200) {
    errors.businessAddress = 'Use 5-200 characters.'
  }

  const businessDescription = values.businessDescription.trim()
  if (!businessDescription) {
    errors.businessDescription = 'Describe your business.'
  } else if (
    businessDescription.length < 10 ||
    businessDescription.length > 1000
  ) {
    errors.businessDescription = 'Use 10-1000 characters.'
  }

  const phone = values.phone.trim()
  if (!phone) errors.phone = 'Enter your phone number.'
  else if (phone.length < 5 || phone.length > 30) {
    errors.phone = 'Use 5-30 characters.'
  }

  const nidNumber = values.nidNumber.trim()
  if (nidNumber.length > 50) {
    errors.nidNumber = 'Use 50 characters or fewer.'
  }

  if (!values.document) {
    errors.document = 'Upload a NID or verification document.'
  }

  if (!values.termsAccepted) {
    errors.termsAccepted = 'Accept the terms to continue.'
  }

  return errors
}
