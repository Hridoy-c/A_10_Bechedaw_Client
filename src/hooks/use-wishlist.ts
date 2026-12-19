'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { addToWishlist, removeFromWishlist } from '@/lib/actions/wishlist'
import { getWishlist } from '@/lib/api/wishlist'
import { authClient } from '@/lib/auth-client'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

export function useWishlist() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const signedIn = Boolean(session?.user)
  const role = (session?.user as { role?: string } | undefined)?.role
  const canUse = signedIn && role !== 'admin'

  const [savedIds, setSavedIds] = useState<ReadonlySet<string>>(new Set())
  const busy = useRef(new Set<string>())

  useEffect(() => {
    if (isPending) return
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      if (!canUse) {
        setSavedIds(new Set())
        return
      }

      getWishlist()
        .then(({ data }) => {
          if (!cancelled) setSavedIds(new Set(data.map((item) => item.listingId)))
        })
        .catch(() => {
          /* hearts simply stay empty if the wishlist can't be loaded */
        })
    })

    return () => {
      cancelled = true
    }
  }, [isPending, canUse])

  const toggle = useCallback(
    async (listingId: string, title: string) => {
      if (isPending) return
      if (!signedIn) {
        toast.info('Please log in to save items to your wishlist.')
        router.push('/login')
        return
      }
      if (role === 'admin') {
        toast.info('Admin accounts do not have a wishlist.')
        return
      }
      if (busy.current.has(listingId)) return

      const wasSaved = savedIds.has(listingId)
      const setSaved = (saved: boolean) =>
        setSavedIds((current) => {
          const next = new Set(current)
          if (saved) next.add(listingId)
          else next.delete(listingId)
          return next
        })

      busy.current.add(listingId)
      setSaved(!wasSaved)

      try {
        if (wasSaved) {
          await removeFromWishlist(listingId)
          toast.info('Removed from wishlist', { description: title })
        } else {
          await addToWishlist(listingId)
          toast.success('Added to wishlist', { description: title })
        }
      } catch (e) {
        setSaved(wasSaved)
        toast.error(errorMessage(e))
      } finally {
        busy.current.delete(listingId)
      }
    },
    [isPending, signedIn, role, savedIds, router],
  )

  const isSaved = useCallback((listingId: string) => savedIds.has(listingId), [savedIds])

  return { isSaved, toggle }
}