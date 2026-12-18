import { requestApp } from '@/lib/api/client'

export type ProfileUser = {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  address: string | null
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
  businessName?: string | null
  businessDescription?: string | null
}

export async function getMyProfile() {
  return requestApp<{ user: ProfileUser }>('/users/me')
}
