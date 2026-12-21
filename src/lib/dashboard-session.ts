
import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { auth } from '@/lib/auth'
import {
  toDashboardRole,
  type DashboardRole,
  type DashboardUser,
} from '@/lib/dashboard-role'

export type DashboardSession = {
  role: DashboardRole
  user: DashboardUser
}

/**
 * Server-side authenticated dashboard session.
 * React cache deduplicates repeated reads during the same request.
 */
export const getDashboardSession = cache(
  async (): Promise<DashboardSession> => {
    const requestHeaders = await headers()

    const session = await auth.api.getSession({
      headers: requestHeaders,
    })

    if (!session) {
      redirect('/login')
    }

    const sessionUser = session.user as {
      role?: string
      name?: string
      email?: string
      image?: string | null
      sellerStatus?: string | null
      sellerSuspended?: boolean
      banned?: boolean
    }

    const role = toDashboardRole(sessionUser.role)

    if (!role) {
      redirect('/login')
    }

    const {
      name,
      email,
      image,
      sellerStatus,
      sellerSuspended,
      banned,
    } = sessionUser

    return {
      role,
      user: {
        name: name || 'User',
        email: email || undefined,
        image: image ?? null,
        sellerStatus: sellerStatus ?? undefined,
        sellerSuspended: Boolean(sellerSuspended),
        banned: Boolean(banned),
      },
    }
  },
)

/**
 * Require a specific dashboard role.
 */
export async function requireDashboardRole(
  role: DashboardRole,
) {
  const session = await getDashboardSession()

  if (session.role !== role) {
    redirect(`/dashboard/${session.role}`)
  }

  return session
}

/**
 * Only approved, active sellers can access seller dashboard pages.
 */
export async function requireApprovedSeller() {
  const session = await requireDashboardRole('seller')

  const {
    sellerStatus,
    sellerSuspended,
    banned,
  } = session.user

  if (
    sellerStatus !== 'approved' ||
    sellerSuspended ||
    banned
  ) {
    redirect('/dashboard/seller/application-status')
  }

  return session
}

/**
 * Allow users with an existing seller application to view
 * their application status, even if they are not approved sellers.
 */
export async function requireSellerApplicationViewer() {
  const session = await getDashboardSession()

  const {
    sellerStatus,
    sellerSuspended,
    banned,
  } = session.user

  const hasApplication =
    (sellerStatus && sellerStatus !== 'none') ||
    sellerSuspended ||
    banned

  if (!hasApplication) {
    redirect(`/dashboard/${session.role}`)
  }

  return session
}
