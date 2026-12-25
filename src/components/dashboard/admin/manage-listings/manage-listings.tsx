'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  BadgeCheckIcon,
  CircleAlertIcon,
  EllipsisIcon,
  EyeIcon,
  PackageIcon,
  SearchIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from 'lucide-react'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import UsersPagination from '@/components/dashboard/admin/manage-users/users-pagination'
import {
  formatCurrency,
  formatDate,
} from '@/components/dashboard/seller/manage-listings/listing-ui'
import {
  deleteAdminListing,
  getAdminCategories,
  getAdminListings,
  updateAdminListing,
  type AdminCategory,
  type AdminListing,
} from '@/lib/api/admin-marketplace'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

const STATUSES = ['all', 'pending', 'approved', 'rejected', 'sold'] as const
const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'views', label: 'Most viewed' },
]

const statusStyles: Record<string, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rejected: 'border-rose-200 bg-rose-50 text-rose-700',
  sold: 'border-slate-200 bg-slate-100 text-slate-700',
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn('font-medium capitalize', statusStyles[status])}
    >
      {status}
    </Badge>
  )
}

export default function ManageListings({ sellerId }: { sellerId?: string }) {
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('all')
  const [categoryId, setCategoryId] = useState('all')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  const [listings, setListings] = useState<AdminListing[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [details, setDetails] = useState<AdminListing | null>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminListing | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [rejectTarget, setRejectTarget] = useState<AdminListing | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectError, setRejectError] = useState<string | null>(null)
  const [rejecting, setRejecting] = useState(false)

  // Debounce the search box so we don't call the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(search.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [search])

  // Category filter options.
  useEffect(() => {
    getAdminCategories({ limit: 100 })
      .then((res) => setCategories(res.data ?? []))
      .catch(() => {
        /* the filter just stays empty */
      })
  }, [])

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)

      getAdminListings({
        search: debounced,
        status: status === 'all' ? undefined : status,
        categoryId: categoryId === 'all' ? undefined : categoryId,
        sellerId,
        sort,
        page,
        limit: PAGE_SIZE,
      })
        .then((res) => {
          if (cancelled) return
          setListings(res.data ?? [])
          setTotal(res.total ?? 0)
        })
        .catch((e: unknown) => {
          if (cancelled) return
          setListings([])
          setTotal(0)
          setError(errorMessage(e))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    })

    return () => {
      cancelled = true
    }
  }, [debounced, status, categoryId, sellerId, sort, page, reloadKey])

  const reload = () => setReloadKey((k) => k + 1)

  const hasFilters =
    search.trim() !== '' ||
    status !== 'all' ||
    categoryId !== 'all' ||
    sort !== 'newest'

  const resetFilters = () => {
    setSearch('')
    setDebounced('')
    setStatus('all')
    setCategoryId('all')
    setSort('newest')
    setPage(1)
  }

  /* ------------------------------- actions ------------------------------- */

  const patchLocal = (id: string, patch: Partial<AdminListing>) =>
    setListings((list) =>
      list.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    )

  const changeStatus = async (listing: AdminListing, next: string) => {
    try {
      const { listing: updated } = await updateAdminListing(listing.id, { status: next })
      const patch: Partial<AdminListing> = {
        status: updated?.status ?? next,
        rejectionReason: updated?.rejectionReason ?? null,
      }
      patchLocal(listing.id, patch)
      setDetails((current) =>
        current?.id === listing.id ? { ...current, ...patch } : current,
      )
      toast.success(next === 'approved' ? 'Listing approved' : 'Listing updated', {
        description: listing.title,
      })
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const openRejectDialog = (listing: AdminListing) => {
    setRejectTarget(listing)
    setRejectReason(listing.rejectionReason ?? '')
    setRejectError(null)
  }

  const closeRejectDialog = () => {
    if (rejecting) return
    setRejectTarget(null)
    setRejectReason('')
    setRejectError(null)
  }

  const confirmReject = async () => {
    if (!rejectTarget || rejecting) return
    const reason = rejectReason.trim()
    if (reason.length < 3) {
      setRejectError('Please enter a meaningful rejection reason (at least 3 characters).')
      return
    }
    if (reason.length > 500) {
      setRejectError('Rejection reason must be at most 500 characters.')
      return
    }

    setRejecting(true)
    setRejectError(null)
    try {
      const { listing: updated } = await updateAdminListing(rejectTarget.id, {
        status: 'rejected',
        rejectionReason: reason,
      })
      const patch: Partial<AdminListing> = {
        status: updated?.status ?? 'rejected',
        rejectionReason: updated?.rejectionReason ?? reason,
      }
      patchLocal(rejectTarget.id, patch)
      setDetails((current) =>
        current?.id === rejectTarget.id ? { ...current, ...patch } : current,
      )
      toast.success('Listing rejected', {
        description: `${rejectTarget.title} — the seller can see your reason and resubmit.`,
      })
      setRejectTarget(null)
      setRejectReason('')
    } catch (e) {
      setRejectError(errorMessage(e))
    } finally {
      setRejecting(false)
    }
  }

  const toggleFeatured = async (listing: AdminListing) => {
    const next = !listing.isFeatured
    try {
      await updateAdminListing(listing.id, { isFeatured: next })
      patchLocal(listing.id, { isFeatured: next })
      toast.success(next ? 'Listing featured' : 'Listing unfeatured', {
        description: listing.title,
      })
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteAdminListing(pendingDelete.id)
      toast.success('Listing deleted', { description: pendingDelete.title })
      if (details?.id === pendingDelete.id) setDetails(null)
      setPendingDelete(null)
      if (page > 1 && listings.length === 1) setPage(page - 1)
      reload()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setDeleting(false)
    }
  }

  /* -------------------------------- render ------------------------------- */

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0F1F2E]">
              Manage Listings
            </h2>
            <Badge variant="secondary" className="font-medium">
              {loading ? 'Loading...' : `${total.toLocaleString()} listings`}
            </Badge>
            {sellerId && (
              <Badge
                variant="outline"
                className="border-[#167D76]/30 bg-[#167D76]/10 text-[#167D76]"
              >
                Filtered by seller
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Review, approve, feature, or remove marketplace listings.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or location"
            aria-label="Search listings"
            className="bg-white pl-9"
          />
        </div>
      </header>

      {/* Filters */}
      <section
        aria-label="Filters"
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
      >
        <div className="space-y-1.5">
          <label htmlFor="admin-listing-status" className="text-xs font-medium text-slate-500">
            Status
          </label>
          <NativeSelect
            id="admin-listing-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as (typeof STATUSES)[number])
              setPage(1)
            }}
            className="w-full"
          >
            {STATUSES.map((s) => (
              <NativeSelectOption key={s} value={s}>
                {s === 'all' ? 'All statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-listing-category" className="text-xs font-medium text-slate-500">
            Category
          </label>
          <NativeSelect
            id="admin-listing-category"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value)
              setPage(1)
            }}
            className="w-full"
          >
            <NativeSelectOption value="all">All categories</NativeSelectOption>
            {categories.map((c) => (
              <NativeSelectOption key={c.id} value={c.id}>
                {c.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="admin-listing-sort" className="text-xs font-medium text-slate-500">
            Sort by
          </label>
          <NativeSelect
            id="admin-listing-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value)
              setPage(1)
            }}
            className="w-full"
          >
            {SORTS.map((s) => (
              <NativeSelectOption key={s.value} value={s.value}>
                {s.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <Button type="button" variant="outline" onClick={resetFilters} disabled={!hasFilters}>
          Reset Filters
        </Button>
      </section>

      {/* Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {error ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <CircleAlertIcon className="h-7 w-7" aria-hidden />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#0F1F2E]">
              Couldn&apos;t load listings
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">{error}</p>
            <Button
              type="button"
              onClick={reload}
              className="mt-5 bg-[#167D76] text-white hover:bg-[#0F635D]"
            >
              Try again
            </Button>
          </div>
        ) : !loading && listings.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#167D76]/10 text-[#167D76]">
              <PackageIcon className="h-7 w-7" aria-hidden />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#0F1F2E]">
              {hasFilters ? 'No listings match your filters' : 'No listings yet'}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {hasFilters
                ? 'Try a different search or reset the filters.'
                : 'Listings created by sellers will appear here.'}
            </p>
            {hasFilters && (
              <Button type="button" variant="outline" onClick={resetFilters} className="mt-5">
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="pl-4">Listing</TableHead>
                  <TableHead className="hidden lg:table-cell">Seller</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden xl:table-cell">Featured</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="w-12 pr-4 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading
                  ? Array.from({ length: 8 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-11 w-11 rounded-lg" />
                            <Skeleton className="h-4 w-40" />
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                        <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-10" /></TableCell>
                        <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell className="pr-4"><Skeleton className="ml-auto h-8 w-8" /></TableCell>
                      </TableRow>
                    ))
                  : listings.map((listing) => (
                      <TableRow key={listing.id}>
                        <TableCell className="pl-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                              {listing.images[0] ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <PackageIcon className="h-5 w-5 text-slate-400" aria-hidden />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-[240px] truncate font-medium text-[#0F1F2E]">
                                {listing.title}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {listing.categoryName || '—'} · {listing.location}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden max-w-[180px] truncate text-slate-600 lg:table-cell">
                          {listing.seller?.businessName || listing.seller?.name || '—'}
                        </TableCell>
                        <TableCell className="font-medium text-[#0F1F2E]">
                          {formatCurrency(listing.price)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={listing.status} />
                        </TableCell>
                        <TableCell className="hidden xl:table-cell">
                          {listing.isFeatured ? (
                            <StarIcon className="h-4 w-4 fill-[#FFA51F] text-[#FFA51F]" aria-label="Featured" />
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </TableCell>
                        <TableCell className="hidden text-slate-600 lg:table-cell">
                          {formatDate(listing.createdAt)}
                        </TableCell>
                        <TableCell className="pr-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Actions for ${listing.title}`}
                                />
                              }
                            >
                              <EllipsisIcon className="h-4 w-4" />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem onClick={() => setDetails(listing)}>
                                <EyeIcon className="h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />

                              {listing.status !== 'approved' && listing.status !== 'sold' && (
                                <DropdownMenuItem onClick={() => changeStatus(listing, 'approved')}>
                                  <BadgeCheckIcon className="h-4 w-4" />
                                  Approve
                                </DropdownMenuItem>
                              )}
                              {listing.status !== 'rejected' && listing.status !== 'sold' && (
                                <DropdownMenuItem onClick={() => openRejectDialog(listing)}>
                                  <XIcon className="h-4 w-4" />
                                  Reject
                                </DropdownMenuItem>
                              )}
                              {listing.status === 'approved' && (
                                <DropdownMenuItem onClick={() => toggleFeatured(listing)}>
                                  <StarIcon className="h-4 w-4" />
                                  {listing.isFeatured ? 'Remove Featured' : 'Mark Featured'}
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onClick={() => setPendingDelete(listing)}>
                                <Trash2Icon className="h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>

            {!loading && (
              <UsersPagination
                page={page}
                pageSize={PAGE_SIZE}
                total={total}
                onChange={setPage}
                label="listings"
              />
            )}
          </>
        )}
      </section>

      {/* Details dialog */}
      <Dialog open={Boolean(details)} onOpenChange={(open) => !open && setDetails(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {details && (
            <>
              <DialogHeader>
                <DialogTitle>{details.title}</DialogTitle>
                <DialogDescription>
                  {details.categoryName || 'Uncategorized'} · {details.location}
                </DialogDescription>
              </DialogHeader>

              {details.images.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {details.images.map((image, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={`${image}-${i}`}
                      src={image}
                      alt={`${details.title} ${i + 1}`}
                      className="h-24 w-full rounded-lg object-cover"
                    />
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={details.status} />
                <Badge variant="outline" className="capitalize">
                  {details.condition.replace('-', ' ')}
                </Badge>
                {details.isFeatured && (
                  <Badge variant="outline" className="border-[#FFA51F]/40 bg-[#FFA51F]/15 text-[#8a5300]">
                    Featured
                  </Badge>
                )}
              </div>

              <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Price</dt>
                  <dd className="mt-1 text-sm text-[#0F1F2E]">{formatCurrency(details.price)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Views</dt>
                  <dd className="mt-1 text-sm text-[#0F1F2E]">{details.views}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Seller</dt>
                  <dd className="mt-1 break-words text-sm text-[#0F1F2E]">
                    {details.seller?.businessName || details.seller?.name || '—'}
                    {details.seller?.email && (
                      <span className="block text-xs text-slate-500">{details.seller.email}</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Created</dt>
                  <dd className="mt-1 text-sm text-[#0F1F2E]">{formatDate(details.createdAt)}</dd>
                </div>
              </dl>

              {details.status === 'rejected' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                    Rejection reason
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-rose-800">
                    {details.rejectionReason || 'No reason recorded for this legacy rejection.'}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-slate-500">Description</p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#0F1F2E]">
                  {details.description}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject listing dialog */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && closeRejectDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject listing</DialogTitle>
            <DialogDescription>
              Tell the seller why{' '}
              <span className="font-medium text-[#0F1F2E]">{rejectTarget?.title}</span>{' '}
              was rejected. The reason is shown to the seller and cleared if the
              listing is resubmitted or approved.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-reject-reason"
              className="text-xs font-medium text-slate-600"
            >
              Rejection reason
            </label>
            <Textarea
              id="admin-reject-reason"
              value={rejectReason}
              onChange={(event) => {
                setRejectReason(event.target.value)
                if (rejectError) setRejectError(null)
              }}
              placeholder="For example: Photos do not clearly show the item's condition."
              rows={4}
              maxLength={500}
              aria-invalid={Boolean(rejectError)}
              aria-describedby={rejectError ? 'admin-reject-reason-error' : 'admin-reject-reason-help'}
              disabled={rejecting}
              className="bg-white"
            />
            {rejectError ? (
              <p
                id="admin-reject-reason-error"
                role="alert"
                className="text-xs font-medium text-rose-700"
              >
                {rejectError}
              </p>
            ) : (
              <p id="admin-reject-reason-help" className="text-xs text-slate-500">
                Required, 3–500 characters. {rejectReason.trim().length}/500
              </p>
            )}
          </div>

          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeRejectDialog}
              disabled={rejecting}
              className="h-10 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void confirmReject()}
              disabled={rejecting}
              className="h-10 rounded-xl"
            >
              {rejecting ? 'Rejecting...' : 'Reject listing'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && !deleting && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-[#0F1F2E]">{pendingDelete?.title}</span>{' '}
              will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete Listing'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}