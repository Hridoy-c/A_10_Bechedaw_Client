'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { banUser as banUserAction, promoteUser, unbanUser as unbanUserAction } from '@/lib/actions/users'
import { getAllUsers } from '@/lib/api/users'

import type { AdminUser, SellerStatus, UserRole } from './types'

const CACHE_KEY = 'bechedaw:admin-users:v1'

const toSellerStatus = (value: unknown): SellerStatus | null => {
  const valueText = String(value ?? '').toLowerCase()
  return valueText === 'pending' || valueText === 'approved' || valueText === 'rejected'
    ? valueText
    : null
}

const toRole = (value: unknown): UserRole => {
  const valueText = String(value ?? 'user').toLowerCase()
  return valueText === 'admin' || valueText === 'seller' ? valueText : 'user'
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any>

function mapUser(raw: Raw): AdminUser {
  return {
    id: String(raw.id ?? raw._id),
    name: raw.name ?? 'Unnamed user',
    email: raw.email ?? '',
    phone: raw.phone ?? raw.phoneNumber ?? null,
    image: raw.image ?? raw.avatar ?? null,
    address: raw.address ?? null,
    role: toRole(raw.role),
    sellerStatus: toSellerStatus(raw.sellerStatus ?? raw.seller?.status),
    banned: Boolean(raw.banned ?? raw.isBanned),
    createdAt: new Date(raw.createdAt ?? Date.now()).toISOString(),
    orders: Array.isArray(raw.orders)
      ? raw.orders.map((order: Raw) => ({
          id: String(order.id ?? order._id),
          title: order.title ?? order.listing?.title ?? 'Order',
          total: Number(order.total ?? order.amount ?? 0),
          status: String(order.status ?? 'pending'),
          createdAt: new Date(order.createdAt ?? Date.now()).toISOString(),
        }))
      : [],
  }
}

const extractList = (raw: unknown): Raw[] => {
  if (Array.isArray(raw)) return raw
  const result = raw as Raw | null
  return result?.data ?? result?.users ?? []
}

function readCachedUsers(): AdminUser[] | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = window.localStorage.getItem(CACHE_KEY)
    if (!stored) return null

    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return null

    return parsed.filter((item): item is AdminUser => {
      if (!item || typeof item !== 'object') return false
      const candidate = item as Partial<AdminUser>
      return typeof candidate.id === 'string' && typeof candidate.name === 'string'
    })
  } catch {
    return null
  }
}

function writeCachedUsers(users: AdminUser[]) {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(users))
  } catch {
    // Storage can be unavailable in private browsing; the in-memory list still works.
  }
}

export function useUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const usersRef = useRef<AdminUser[]>([])

  const commit = useCallback((next: AdminUser[]) => {
    usersRef.current = next
    setUsers(next)
    writeCachedUsers(next)
  }, [])

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) setLoading(true)
      setError(null)

      try {
        const raw = await getAllUsers()
        commit(extractList(raw).map(mapUser))
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not load users.')
      } finally {
        setLoading(false)
      }
    },
    [commit],
  )

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      const cached = readCachedUsers()
      if (cached?.length) {
        usersRef.current = cached
        setUsers(cached)
        setLoading(false)
      }

      void load({ silent: Boolean(cached?.length) })
    })

    return () => {
      cancelled = true
    }
  }, [load])

  const patchUser = (id: string, patch: Partial<AdminUser>) => {
    commit(
      usersRef.current.map((user) => (user.id === id ? { ...user, ...patch } : user)),
    )
  }

  /* Actions call the admin API first; local state is only updated on success. */
  const banUser = async (id: string) => {
    await banUserAction(id)
    patchUser(id, { banned: true })
  }

  const unbanUser = async (id: string) => {
    await unbanUserAction(id)
    patchUser(id, { banned: false })
  }

  const promoteToSeller = async (id: string) => {
    await promoteUser(id)
    // Admin promotion is treated as approved; seller reviews stay on Manage Sellers.
    patchUser(id, { role: 'seller', sellerStatus: 'approved' })
  }

  return {
    users,
    loading,
    error,
    reload: () => load(),
    banUser,
    unbanUser,
    promoteToSeller,
  }
}
