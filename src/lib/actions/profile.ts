import { requestApp } from '@/lib/api/client'
import type { ProfileUpdatePayload, ProfileUser } from '@/lib/api/profile'

export function updateProfile(payload: ProfileUpdatePayload) {
  return requestApp<{ user: ProfileUser }>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}
