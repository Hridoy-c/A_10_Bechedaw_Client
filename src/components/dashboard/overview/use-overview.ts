'use client'

import { useEffect, useState } from 'react'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

/** `fetcher` must be a stable (module-level) function. */
export function useOverview<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)

      fetcher()
        .then((result) => {
          if (!cancelled) setData(result)
        })
        .catch((e: unknown) => {
          if (!cancelled) setError(errorMessage(e))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [fetcher, reloadKey])

  return { data, setData, loading, error, reload: () => setReloadKey((k) => k + 1) }
}