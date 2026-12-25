'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { performSellerAction } from '@/lib/actions/sellers'
import {
  getAdminSellerApplication,
  getAllSellers,
  getSellerDetails,
  getSellerStats,
  type SellerQuery,
  type SellerStats,
} from '@/lib/api/sellers'

import type {
  Seller,
  SellerAction,
  SellerApplicationDto,
  SellerDetails,
  SellerDisplayStatus,
  SellerDocument,
  SellerDto,
} from './types'

export const errorMessage = (e: unknown, fallback = 'Something went wrong. Please try again.') =>
  e instanceof Error ? e.message : fallback

const toIso = (value: string | null | undefined) => {
  const d = new Date(value ?? Date.now())
  return (Number.isNaN(d.getTime()) ? new Date() : d).toISOString()
}

const toStatus = (dto: SellerDto): SellerDisplayStatus =>
  dto.banned ? 'banned' : dto.suspended ? 'suspended' : dto.sellerStatus

const toDocuments = (documents: SellerDto['documents']): SellerDocument[] =>
  ((documents ?? []) as unknown[]).map((document) =>
    typeof document === 'string'
      ? {
          name: 'Verification document',
          format: null,
          bytes: 0,
          uploadedAt: null,
          downloadUrl: document,
        }
      : (document as SellerDocument),
  )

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
    documents: toDocuments(dto.documents),
    status: toStatus(dto),
    rejectionReason: dto.rejectionReason,
    appliedAt: toIso(dto.appliedAt ?? dto.createdAt),
    createdAt: toIso(dto.createdAt),
  }
}

/* -------------------------------------------------------------------------- */

export function useSellers(query: SellerQuery) {
  const queryKey = JSON.stringify(query)
  const [sellers, setSellers] = useState<Seller[]>([])
  const [stats, setStats] = useState<SellerStats | null>(null)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const latestRequest = useRef(0)

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      const requestId = ++latestRequest.current
      if (!options?.silent) setLoading(true)
      setError(null)

      try {
        const [list, summary] = await Promise.all([
          getAllSellers(JSON.parse(queryKey) as SellerQuery),
          getSellerStats(),
        ])
        if (requestId !== latestRequest.current) return

        setSellers((list.data ?? []).map(mapSeller))
        setStats(summary)
        setTotal(list.total)
        setTotalPages(list.totalPages)
      } catch (e) {
        if (requestId === latestRequest.current) {
          setError(errorMessage(e, 'Could not load sellers.'))
        }
      } finally {
        if (requestId === latestRequest.current) setLoading(false)
      }
    },
    [queryKey],
  )

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) void load()
    })
    return () => {
      cancelled = true
    }
  }, [load])

  /** Calls the API first, then reloads server-side data so filters stay authoritative. */
  const runAction = async (id: string, action: SellerAction, reason?: string) => {
    await performSellerAction(id, action, reason)
    await load({ silent: true })
  }

  return {
    sellers,
    stats,
    total,
    totalPages,
    loading,
    error,
    reload: () => load(),
    runAction,
  }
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

/* -------------------------------------------------------------------------- */

type ApplicationResult = { id: string; data?: SellerApplicationDto; error?: string }

/** Loads the admin-only application, including short-lived document links. */
export function useSellerApplication(id: string | null, enabled: boolean) {
  const [result, setResult] = useState<ApplicationResult | null>(null)

  useEffect(() => {
    if (!id || !enabled) return
    let cancelled = false

    getAdminSellerApplication(id)
      .then((res) => {
        if (cancelled) return
        setResult({ id, data: res.application })
      })
      .catch((e) => {
        if (!cancelled) {
          setResult({ id, error: errorMessage(e, 'Could not load this application.') })
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, enabled])

  const current = id && result?.id === id ? result : null
  return {
    application: current?.data ?? null,
    error: current?.error ?? null,
    loading: Boolean(id && enabled && !current),
  }
}
