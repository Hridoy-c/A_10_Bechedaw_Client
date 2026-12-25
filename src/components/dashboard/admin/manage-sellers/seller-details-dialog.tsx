'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'

import { formatCurrency, formatDate, UserAvatar } from '../manage-users/user-ui'
import { DocumentList, SellerInfo, SellerStatusBadge } from './seller-ui'
import type { Seller } from './types'
import { useSellerApplication, useSellerDetails } from './use-sellers'

interface Props {
  seller: Seller | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onViewListings: (seller: Seller) => void
  onViewSales: (seller: Seller) => void
}

function Tile({ label, value, loading }: { label: string; value: string; loading: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      {loading ? (
        <Skeleton className="mt-1.5 h-6 w-16" />
      ) : (
        <p className="mt-0.5 text-lg font-semibold text-[#0F1F2E]">{value}</p>
      )}
    </div>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  )
}

export default function SellerDetailsDialog({ seller, open, onOpenChange, onViewListings, onViewSales }: Props) {
  const { details, loading, error } = useSellerDetails(seller?.id ?? null, open)
  const {
    application,
    loading: applicationLoading,
    error: applicationError,
  } = useSellerApplication(seller?.id ?? null, open)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {seller && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <UserAvatar user={seller} className="h-16 w-16 text-lg" />
                <div className="min-w-0 text-left">
                  <DialogTitle className="truncate text-xl">{seller.name}</DialogTitle>
                  <DialogDescription className="truncate">{seller.email}</DialogDescription>
                  <div className="mt-2">
                    <SellerStatusBadge status={seller.status} />
                  </div>
                </div>
              </div>
            </DialogHeader>

            <SellerInfo seller={seller} />

            <section aria-label="Verification documents" className="space-y-3">
              <h3 className="text-sm font-semibold text-[#0F1F2E]">Verification documents</h3>
              {applicationLoading ? (
                <p className="text-sm text-slate-500">Loading secure document links...</p>
              ) : applicationError ? (
                <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {applicationError}
                </p>
              ) : (
                <DocumentList documents={application?.documents ?? seller.documents} />
              )}
            </section>

            <section aria-label="Seller activity" className="space-y-3">
              <h3 className="text-sm font-semibold text-[#0F1F2E]">Activity</h3>

              {error ? (
                <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Tile label="Listings" value={String(details?.listingsCount ?? 0)} loading={loading} />
                    <Tile label="Sales" value={String(details?.salesCount ?? 0)} loading={loading} />
                    <Tile label="Revenue" value={formatCurrency(details?.revenue ?? 0)} loading={loading} />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-xs font-medium uppercase tracking-wide text-slate-500">Recent listings</h4>
                      {seller.status === 'approved' && (
                        <Button type="button" variant="outline" size="sm" onClick={() => onViewListings(seller)}>
                          View Listings
                        </Button>
                      )}
                    </div>
                    {loading ? (
                      <ListSkeleton />
                    ) : details && details.listings.length > 0 ? (
                      <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                        {details.listings.map((l) => (
                          <li key={l.id} className="flex items-center justify-between gap-3 px-4 py-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#0F1F2E]">{l.title}</p>
                              <p className="text-xs text-slate-500">{formatDate(l.createdAt ?? '')}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              <Badge variant="secondary" className="capitalize">
                                {l.status}
                              </Badge>
                              <span className="text-sm font-semibold text-[#0F1F2E]">{formatCurrency(l.price)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-sm text-slate-500">
                        No listings yet.
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-xs font-medium uppercase tracking-wide text-slate-500">Recent sales</h4>
                      {seller.status === 'approved' && (
                        <Button type="button" variant="outline" size="sm" onClick={() => onViewSales(seller)}>
                          View Sales
                        </Button>
                      )}
                    </div>
                    {loading ? (
                      <ListSkeleton />
                    ) : details && details.sales.length > 0 ? (
                      <ul className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                        {details.sales.map((s) => (
                          <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#0F1F2E]">{s.title}</p>
                              <p className="text-xs text-slate-500">{formatDate(s.createdAt ?? '')}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                              <Badge variant="secondary" className="capitalize">
                                {s.status}
                              </Badge>
                              <span className="text-sm font-semibold text-[#0F1F2E]">{formatCurrency(s.total)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-sm text-slate-500">
                        No sales yet.
                      </p>
                    )}
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
