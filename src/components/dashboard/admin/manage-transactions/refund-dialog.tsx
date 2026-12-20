'use client'

import { Loader2Icon } from 'lucide-react'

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
import { Textarea } from '@/components/ui/textarea'
import type { Transaction } from '@/lib/api/transactions'

import { formatMoney } from './transaction-ui'

type Props = {
  transaction: Transaction | null
  loading: boolean
  reason: string
  onReasonChange: (reason: string) => void
  onCancel: () => void
  onConfirm: () => void
}

export default function RefundDialog({ transaction, loading, reason, onReasonChange, onCancel, onConfirm }: Props) {
  return (
    <AlertDialog open={transaction !== null} onOpenChange={(open) => !open && !loading && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Refund this payment?</AlertDialogTitle>
          <AlertDialogDescription>
            {transaction ? (
              <>
                <span className="font-semibold text-ink-900">{formatMoney(transaction.amount)}</span> will be returned to{' '}
                {transaction.buyer.name} through Stripe. This can&apos;t be undone.
              </>
            ) : null}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-1.5">
          <Label htmlFor="refund-reason" className="text-xs font-medium text-ink-500">
            Reason (optional)
          </Label>
          <Textarea
            id="refund-reason"
            rows={3}
            maxLength={300}
            disabled={loading}
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="e.g. Item was not as described."
          />
          <p className="text-right text-xs text-ink-400">{reason.length}/300</p>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <Button type="button" variant="destructive" onClick={onConfirm} disabled={loading}>
            {loading && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
            {loading ? 'Processing refund...' : 'Refund payment'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}