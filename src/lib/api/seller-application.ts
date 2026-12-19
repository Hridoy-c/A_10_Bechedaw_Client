import { requestApp } from './client'

export type SellerApplicationStatus =
  | 'none'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'banned'

export type SellerApplicationDocument = {
  name: string
  format: string | null
  bytes: number
  uploadedAt: string | null
  downloadUrl?: string
}

export type SellerApplicationDto = {
  id: string
  sellerId: string
  applicant: {
    name: string
    email: string
    phone: string | null
    image: string | null
  }
  businessName: string | null
  businessDescription: string | null
  nidNumber: string | null
  address: string | null
  nidOrDocument: SellerApplicationDocument[]
  documents: SellerApplicationDocument[]
  status: SellerApplicationStatus
  rejectionReason: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  appliedAt: string | null
  createdAt: string | null
}

export type SellerApplicationState = {
  status: SellerApplicationStatus
  application: SellerApplicationDto | null
}

export type SellerApplicationPayload = {
  phone: string
  businessName: string
  businessDescription: string
  businessAddress: string
  nidNumber?: string | null
  document: string
  documentName: string
  termsAccepted: true
}

/** The authenticated user is identified by the JWT, never by the payload. */
export function submitSellerApplication(payload: SellerApplicationPayload) {
  return requestApp<{ application: SellerApplicationDto }>('/seller/apply', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getMySellerApplication() {
  return requestApp<SellerApplicationState>('/seller/application-status')
}
