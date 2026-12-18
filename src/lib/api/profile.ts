import { requestApp } from '@/lib/api/client'

export type ProfileUser = {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  address: string | null
  city: string | null
  businessName: string | null
  businessDescription: string | null
  emailVerified: boolean
  role: string
  sellerStatus: string
  banned: boolean
  createdAt: string | null
  updatedAt: string | null
}

export type ProfileUpdatePayload = {
  name: string
  image?: string | null
  phone?: string | null
  address?: string | null
  city?: string | null
  businessName?: string | null
  businessDescription?: string | null
}

export async function getMyProfile() {
  return requestApp<{ user: ProfileUser }>('/users/me')
}

// Backend accepts partial updates, so every field is optional here.
export async function updateMyProfile(payload: Partial<ProfileUpdatePayload>) {
  return requestApp<{ user: ProfileUser }>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

// Pass a base64 data URL or an https URL to set the image, or null to remove it.
export async function updateMyProfileImage(image: string | null) {
  return updateMyProfile({ image })
}