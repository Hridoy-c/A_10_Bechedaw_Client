'use client'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

import type { AdminUser } from './types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: AdminUser | null
  action: 'ban' | 'unban'
  loading: boolean
  onConfirm: () => void
}

export default function ConfirmStatusDialog({ open, onOpenChange, user, action, loading, onConfirm }: Props) {
  const isBan = action === 'ban'

  return (
    <AlertDialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{isBan ? 'Ban this user?' : 'Unban this user?'}</AlertDialogTitle>
          <AlertDialogDescription>
            {isBan
              ? `${user?.name ?? 'This user'} will lose access to their account and won't be able to buy or sell on Bechedaw until you unban them.`
              : `${user?.name ?? 'This user'} will regain access to their account and can buy and sell on Bechedaw again.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant={isBan ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={loading}
            className={isBan ? undefined : 'bg-[#167D76] text-white hover:bg-[#0F635D]'}
          >
            {loading ? (isBan ? 'Banning...' : 'Unbanning...') : isBan ? 'Ban User' : 'Unban User'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

