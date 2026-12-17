'use client'
import { useCallback, useEffect, useState } from 'react'

// change to your real file and function name

import type { AdminUser, SellerStatus, UserRole } from './types'
import { getAllUsers } from '@/lib/api/users'

/* -------------------------------------------------------------------------- */
/*  Mapping: adjust the field names here once to match your API response.     */
/* -------------------------------------------------------------------------- */

const toSellerStatus = (value: unknown): SellerStatus | null => {
  const v = String(value ?? '').toLowerCase()
  return v === 'pending' || v === 'approved' || v === 'rejected' ? v : null
}

const toRole = (value: unknown): UserRole => {
  const v = String(value ?? 'user').toLowerCase()
  return v === 'admin' || v === 'seller' ? v : 'user'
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
      ? raw.orders.map((o: Raw) => ({
          id: String(o.id ?? o._id),
          title: o.title ?? o.listing?.title ?? 'Order',
          total: Number(o.total ?? o.amount ?? 0),
          status: String(o.status ?? 'pending'),
          createdAt: new Date(o.createdAt ?? Date.now()).toISOString(),
        }))
      : [],
  }
}

const extractList = (raw: unknown): Raw[] => {
  if (Array.isArray(raw)) return raw
  const r = raw as Raw | null
  return r?.users ?? r?.data ?? []
}

/* -------------------------------------------------------------------------- */

export function useUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const raw = await getAllUsers()
      setUsers(extractList(raw).map(mapUser))
    } catch (e) {
      console.error('useUsers failed:', e)
      setError(e instanceof Error ? e.message : 'Could not load users.')
    
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const patchUser = (id: string, patch: Partial<AdminUser>) =>
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)))

  /* ---- Actions: UI-only for now -------------------------------------------
     Each one should call your API, then update local state on success.
     Throw an Error on failure; the page shows it as an error toast.        */

  const banUser = async (id: string) => {
    // TODO: await banUserApi(id)
    patchUser(id, { banned: true })
  }

  const unbanUser = async (id: string) => {
    // TODO: await unbanUserApi(id)
    patchUser(id, { banned: false })
  }

  const promoteToSeller = async (id: string) => {
    // TODO: await promoteToSellerApi(id)
    // Admin promotion is treated as approved; seller reviews stay on Manage Sellers.
    patchUser(id, { role: 'seller', sellerStatus: 'approved' })
  }

  return { users, loading, error, reload: load, banUser, unbanUser, promoteToSeller }
}

