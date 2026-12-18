'use client'

import { useEffect, useState } from 'react'

import { getMyListings } from '@/lib/api/listings'

import type { Listing } from './types'

type Options = {
  search: string
  status: string
  sort: string
  page: number
  limit: number
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Could not load your listings.'

export function useListings({ search, status, sort, page, limit }: Options) {
  const [listings, setListings] = useState<Listing[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setError(null)

      getMyListings({ search, status, sort, page, limit })
        .then((result) => {
          if (cancelled) return
          setListings(result.data ?? [])
          setTotal(result.total ?? 0)
          setTotalPages(Math.max(1, result.totalPages ?? 1))
        })
        .catch((cause: unknown) => {
          if (cancelled) return
          setListings([])
          setTotal(0)
          setTotalPages(1)
          setError(errorMessage(cause))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [search, status, sort, page, limit, reloadKey])

  return {
    listings,
    total,
    totalPages,
    loading,
    error,
    reload: () => setReloadKey((key) => key + 1),
  }
}
