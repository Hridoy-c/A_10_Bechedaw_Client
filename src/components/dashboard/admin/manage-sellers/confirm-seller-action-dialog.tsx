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
import { Label } from '@/components/ui/label'

import type { Seller, SellerAction } from './types'

interface Copy {
  title: string
  description: (name: string) => string
  confirm: string
  busy: string
  destructive: boolean
}

const COPY: Record<SellerAction, Copy> = {
  approve: {
    title: 'Approve this application?',
    description: (name) => `${name} will become a verified seller and can start listing items on Bechedaw.`,
    confirm: 'Approve Seller',
    busy: 'Approving...',
    destructive: false,
  },
  reject: {
    title: 'Reject this application?',
    description: (name) => `${name}'s seller application will be rejected. They will not be able to sell on Bechedaw.`,
    confirm: 'Reject Application',
    busy: 'Rejecting...',
    destructive: true,
  },
  suspend: {
    title: 'Suspend this seller?',
    description: (name) =>
      `${name} will be temporarily blocked from selling. Their account stays active and you can reactivate them any time.`,
    confirm: 'Suspend Seller',
    busy: 'Suspending...',
    destructive: true,
  },
  ban: {
    title: 'Ban this seller?',
    description: (name) =>
      `${name} will lose access to their account and won't be able to buy or sell on Bechedaw until you unban them.`,
    confirm: 'Ban Seller',
    busy: 'Banning...',
    destructive: true,
  },
  reactivate: {
    title: 'Reactivate this seller?',
    description: (name) => `${name} will be able to list and sell items on Bechedaw again.`,
    confirm: 'Reactivate Seller',
    busy: 'Reactivating...',
    destructive: false,
  },
  unsuspend: {
    title: 'Unsuspend this seller?',
    description: (name) => `${name} will regain access to seller tools and can list items again.`,
    confirm: 'Unsuspend Seller',
    busy: 'Unsuspending...',
    destructive: false,
  },
  reconsider: {
    title: 'Reconsider this application?',
    description: (name) =>
      `${name}'s application will return to pending so it can be reviewed again.`,
    confirm: 'Reconsider Application',
    busy: 'Reconsidering...',
    destructive: false,
  },
  unban: {
    title: 'Unban this seller?',
    description: (name) => `${name} will regain access to their account and can sell on Bechedaw again.`,
    confirm: 'Unban Seller',
    busy: 'Unbanning...',
    destructive: false,
  },
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  seller: Seller | null
  action: SellerAction
  loading: boolean
  reason: string
  onReasonChange: (reason: string) => void
  onConfirm: () => void
}

export default function ConfirmSellerActionDialog({
  open,
  onOpenChange,
  seller,
  action,
  loading,
  reason,
  onReasonChange,
  onConfirm,
}: Props) {
  const copy = COPY[action]
  const name = seller?.name ?? 'This seller'

  return (
    <AlertDialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title}</AlertDialogTitle>
          <AlertDialogDescription>{copy.description(name)}</AlertDialogDescription>
        </AlertDialogHeader>

        {action === 'reject' && (
          <div className="space-y-1.5">
            <Label htmlFor="reject-reason" className="text-xs font-medium text-slate-500">
              Reason (optional)
            </Label>
            <textarea
              id="reject-reason"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              maxLength={500}
              rows={3}
              disabled={loading}
              placeholder="e.g. The uploaded NID photo is unreadable."
              className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            />
            <p className="text-right text-xs text-slate-400">{reason.length}/500</p>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant={copy.destructive ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={loading}
            className={copy.destructive ? undefined : 'bg-[#167D76] text-white hover:bg-[#0F635D]'}
          >
            {loading ? copy.busy : copy.confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
