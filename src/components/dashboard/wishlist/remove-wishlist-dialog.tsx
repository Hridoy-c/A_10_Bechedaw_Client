'use client'

import { Loader2Icon } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { WishlistItem } from '@/lib/api/wishlist'

type Props = {
  item: WishlistItem | null
  removing: boolean
  onCancel: () => void
  onConfirm: () => void
}

export default function RemoveWishlistDialog({ item, removing, onCancel, onConfirm }: Props) {
  const title = item?.listing?.title

  return (
    <AlertDialog open={item !== null} onOpenChange={(open) => !open && !removing && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove from wishlist?</AlertDialogTitle>
          <AlertDialogDescription>
            {title ? `“${title}” will be removed from your wishlist.` : 'This item will be removed from your wishlist.'}{' '}
            You can add it again later from the listing page.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={removing}>Keep it</AlertDialogCancel>
          <AlertDialogAction
            disabled={removing}
            onClick={(event) => {
              event.preventDefault()
              onConfirm()
            }}
            className="bg-rose-600 text-white hover:bg-rose-700"
          >
            {removing && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}