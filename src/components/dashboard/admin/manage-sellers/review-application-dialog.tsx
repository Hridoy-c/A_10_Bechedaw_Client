'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import { UserAvatar } from '../manage-users/user-ui'
import { DocumentList, SellerInfo } from './seller-ui'
import type { Seller } from './types'
import { useSellerApplication } from './use-sellers'

interface Props {
  seller: Seller | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onApprove: (seller: Seller) => void
  onReject: (seller: Seller) => void
}

export default function ReviewApplicationDialog({ seller, open, onOpenChange, onApprove, onReject }: Props) {
  const { application, loading, error } = useSellerApplication(seller?.id ?? null, open)
  const documents = application?.documents ?? seller?.documents ?? []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {seller && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <UserAvatar user={seller} className="h-14 w-14 text-base" />
                <div className="min-w-0 text-left">
                  <DialogTitle className="truncate text-xl">Review application</DialogTitle>
                  <DialogDescription className="truncate">
                    {seller.name} · {seller.email}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <SellerInfo seller={seller} />

            <section aria-label="Verification documents" className="space-y-3">
              <h3 className="text-sm font-semibold text-[#0F1F2E]">Verification documents</h3>
              {loading ? (
                <p className="text-sm text-slate-500">Loading secure document links...</p>
              ) : error ? (
                <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
              ) : (
                <DocumentList documents={documents} />
              )}
            </section>

            {seller.status === 'pending' ? (
              <DialogFooter className="gap-2 sm:gap-2">
                <Button type="button" variant="destructive" onClick={() => onReject(seller)}>
                  Reject
                </Button>
                <Button
                  type="button"
                  onClick={() => onApprove(seller)}
                  className="bg-[#167D76] text-white hover:bg-[#0F635D]"
                >
                  Approve
                </Button>
              </DialogFooter>
            ) : (
              <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
                This application has already been reviewed, so there&apos;s nothing left to decide.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
