'use client'

import { useCallback, useEffect, useState } from 'react'

import { performSellerAction } from '@/lib/actions/sellers'
import { getAllSellers, getSellerDetails } from '@/lib/api/sellers'

import type { Seller, SellerAction, SellerDetails, SellerDisplayStatus, SellerDto } from './types'

export const errorMessage = (e: unknown, fallback = 'Something went wrong. Please try again.') =>
  e instanceof Error ? e.message : fallback

const toIso = (value: string | null | undefined) => {
  const d = new Date(value ?? Date.now())
  return (Number.isNaN(d.getTime()) ? new Date() : d).toISOString()
}

const toStatus = (dto: SellerDto): SellerDisplayStatus =>
  dto.banned ? 'banned' : dto.suspended ? 'suspended' : dto.sellerStatus

function mapSeller(dto: SellerDto): Seller {
  return {
    id: dto.id,
    name: dto.name || 'Unnamed seller',
    email: dto.email,
    image: dto.image,
    phone: dto.phone,
    address: dto.address,
    businessName: dto.businessName,
    businessDescription: dto.businessDescription,
    nidNumber: dto.nidNumber,
    documents: dto.documents ?? [],
    status: toStatus(dto),
    rejectionReason: dto.rejectionReason,
    appliedAt: toIso(dto.appliedAt ?? dto.createdAt),
    createdAt: toIso(dto.createdAt),
  }
}

/* -------------------------------------------------------------------------- */

export function useSellers() {
  const [sellers, setSellers] = useState<Seller[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAllSellers()
      setSellers((res.data ?? []).map(mapSeller))
    } catch (e) {
      setError(errorMessage(e, 'Could not load sellers.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (!cancelled) void load()
    })

    return () => {
      cancelled = true
    }
  }, [load])

  /** Calls the API, then swaps the updated seller into local state. Throws on failure. */
  const runAction = async (id: string, action: SellerAction, reason?: string) => {
    const { seller } = await performSellerAction(id, action, reason)
    setSellers((list) => list.map((s) => (s.id === id ? mapSeller(seller) : s)))
  }

  return { sellers, loading, error, reload: load, runAction }
}

/* -------------------------------------------------------------------------- */

type DetailsResult = { id: string; data?: SellerDetails; error?: string }

/** Loads a seller's listings and sales whenever the details dialog opens. */
export function useSellerDetails(id: string | null, enabled: boolean) {
  const [result, setResult] = useState<DetailsResult | null>(null)

  useEffect(() => {
    if (!id || !enabled) return
    let cancelled = false

    getSellerDetails(id)
      .then((res) => {
        if (cancelled) return
        setResult({
          id,
          data: {
            listingsCount: res.listingsCount,
            listings: res.listings.map((l) => ({ ...l, createdAt: toIso(l.createdAt) })),
            salesCount: res.salesCount,
            revenue: res.revenue,
            sales: res.sales.map((s) => ({ ...s, createdAt: toIso(s.createdAt) })),
          },
        })
      })
      .catch((e) => {
        if (!cancelled) setResult({ id, error: errorMessage(e, 'Could not load seller activity.') })
      })

    return () => {
      cancelled = true
    }
  }, [id, enabled])

  const current = id && result?.id === id ? result : null
  return {
    details: current?.data ?? null,
    error: current?.error ?? null,
    loading: Boolean(id && enabled && !current),
  }
}