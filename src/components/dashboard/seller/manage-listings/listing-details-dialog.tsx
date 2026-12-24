'use client'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

import { ConditionBadge, formatCurrency, formatDate, ListingThumb, StatusBadge } from './listing-ui'
import type { Listing } from './types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  listing: Listing | null
}

export default function ListingDetailsDialog({ open, onOpenChange, listing }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{listing?.title ?? 'Listing details'}</DialogTitle>
          <DialogDescription>All information saved for this listing.</DialogDescription>
        </DialogHeader>

        {listing && (
          <div className="space-y-5">
            {listing.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {listing.images.map((image, index) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={image}
                    src={image}
                    alt={`${listing.title} image ${index + 1}`}
                    className="h-20 w-full rounded-lg object-cover"
                  />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={listing.status} />
              <ConditionBadge condition={listing.condition} />
            </div>

            {listing.status === 'rejected' && (
              <div
                role="status"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
              >
                {listing.rejectionReason ? (
                  <>
                    <p className="font-semibold">Rejection reason</p>
                    <p className="mt-1 whitespace-pre-wrap">{listing.rejectionReason}</p>
                    <p className="mt-2 text-xs text-rose-600">
                      Choose Edit and resubmit after fixing this so an admin can review it again.
                    </p>
                  </>
                ) : (
                  <p>
                    This listing was rejected. Choose Edit and resubmit after updating the
                    details so an admin can review it again.
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Detail label="Price" value={formatCurrency(listing.price)} />
              <Detail label="Category" value={listing.categoryName || '—'} />
              <Detail label="Location" value={listing.location || '—'} />
              <Detail label="Views" value={String(listing.views)} />
              <Detail label="Created" value={formatDate(listing.createdAt)} />
              <Detail label="Updated" value={formatDate(listing.updatedAt)} />
            </div>

            <div>
              <p className="text-xs font-medium text-ink-500">Description</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-900">
                {listing.description}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 md:hidden">
              <ListingThumb listing={listing} className="mr-auto" />
            </div>

            <DialogClose render={<Button variant="outline" type="button" className="w-full" />}>
              Close
            </DialogClose>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-ink-500">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-ink-900">{value}</p>
    </div>
  )
}
