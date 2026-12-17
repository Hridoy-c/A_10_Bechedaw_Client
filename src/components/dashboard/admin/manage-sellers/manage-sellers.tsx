'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlertIcon, SearchIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import UsersPagination from '../manage-users/users-pagination'
import ConfirmSellerActionDialog from './confirm-seller-action-dialog'
import ReviewApplicationDialog from './review-application-dialog'
import SellerDetailsDialog from './seller-details-dialog'
import SellersFilters from './sellers-filters'
import SellersStats from './sellers-stats'
import SellersTable, { SellersEmptyState } from './sellers-table'
import {
  DEFAULT_FILTERS,
  type Seller,
  type SellerAction,
  type SellerActionHandlers,
  type SellerFilters,
} from './types'
import { errorMessage, useSellers } from './use-sellers'

const PAGE_SIZE = 10

const successMessage = (action: SellerAction, name: string) =>
  ({
    approve: `${name} is now an approved seller.`,
    reject: `${name}'s application has been rejected.`,
    suspend: `${name} has been suspended.`,
    ban: `${name} has been banned.`,
    reactivate: `${name} has been reactivated.`,
    unban: `${name} has been unbanned.`,
  })[action]

export default function ManageSellers() {
  const router = useRouter()
  const { sellers, loading, error, reload, runAction } = useSellers()

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<SellerFilters>(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)

  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const [reviewId, setReviewId] = useState<string | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)

  const [pending, setPending] = useState<{ sellerId: string; action: SellerAction } | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  /* ------------------------------ filtering ------------------------------ */

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const from = filters.joinedFrom ? new Date(`${filters.joinedFrom}T00:00:00`).getTime() : null
    const to = filters.joinedTo ? new Date(`${filters.joinedTo}T23:59:59.999`).getTime() : null

    return sellers
      .filter((s) => {
        if (q && !s.name.toLowerCase().includes(q) && !s.email.toLowerCase().includes(q)) return false
        if (filters.status !== 'All' && s.status !== filters.status.toLowerCase()) return false
        const joined = new Date(s.createdAt).getTime()
        if (from !== null && joined < from) return false
        if (to !== null && joined > to) return false
        return true
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [sellers, search, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const pendingCount = sellers.filter((s) => s.status === 'pending').length
  const hasActiveFilters =
    search.trim() !== '' ||
    (Object.keys(DEFAULT_FILTERS) as (keyof SellerFilters)[]).some((k) => filters[k] !== DEFAULT_FILTERS[k])

  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const changeFilters = (patch: Partial<SellerFilters>) => {
    setFilters((f) => ({ ...f, ...patch }))
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setFilters(DEFAULT_FILTERS)
    setPage(1)
  }

  /* ------------------------------- actions ------------------------------- */

  const detailsSeller = sellers.find((s) => s.id === detailsId) ?? null
  const reviewSeller = sellers.find((s) => s.id === reviewId) ?? null
  const confirmSeller = sellers.find((s) => s.id === pending?.sellerId) ?? null

  const askConfirm = (seller: Seller, action: SellerAction) => {
    setReason('')
    setPending({ sellerId: seller.id, action })
    setConfirmOpen(true)
  }

  const handleConfirm = async () => {
    if (!pending || !confirmSeller) return
    setBusy(true)
    try {
      await runAction(confirmSeller.id, pending.action, reason)
      toast.success(successMessage(pending.action, confirmSeller.name))
      setConfirmOpen(false)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const actions: SellerActionHandlers = {
    onViewDetails: (s) => {
      setDetailsId(s.id)
      setDetailsOpen(true)
    },
    onReview: (s) => {
      setReviewId(s.id)
      setReviewOpen(true)
    },
    onApprove: (s) => {
      setReviewOpen(false)
      askConfirm(s, 'approve')
    },
    onReject: (s) => {
      setReviewOpen(false)
      askConfirm(s, 'reject')
    },
    onViewListings: (s) => router.push(`/dashboard/admin/listings?sellerId=${s.id}`),
    onViewSales: (s) => router.push(`/dashboard/admin/orders?sellerId=${s.id}`),
    onSuspend: (s) => askConfirm(s, 'suspend'),
    onBan: (s) => askConfirm(s, 'ban'),
    onReactivate: (s) => askConfirm(s, s.status === 'banned' ? 'unban' : 'reactivate'),
  }

  /* -------------------------------- render ------------------------------- */

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0F1F2E]">Manage Sellers</h2>
            <Badge variant="secondary" className="font-medium">
              {loading ? 'Loading...' : `${sellers.length.toLocaleString()} total sellers`}
            </Badge>
            {!loading && !error && pendingCount > 0 && (
              <Badge variant="outline" className="border-amber-200 bg-amber-50 font-medium text-amber-700">
                {pendingCount.toLocaleString()} pending {pendingCount === 1 ? 'application' : 'applications'}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">Review seller applications and manage verified sellers.</p>
        </div>

        <div className="relative w-full md:w-80">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search sellers by name or email"
            className="bg-white pl-9"
          />
        </div>
      </header>

      <SellersStats sellers={sellers} loading={loading} />

      <SellersFilters filters={filters} onChange={changeFilters} onReset={resetFilters} canReset={hasActiveFilters} />

      {/* Table card */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {error ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <CircleAlertIcon className="h-7 w-7" aria-hidden />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#0F1F2E]">Couldn&apos;t load sellers</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">{error}</p>
            <Button type="button" onClick={reload} className="mt-5 bg-[#167D76] text-white hover:bg-[#0F635D]">
              Try again
            </Button>
          </div>
        ) : !loading && filtered.length === 0 ? (
          <SellersEmptyState filtered={sellers.length > 0} onReset={resetFilters} />
        ) : (
          <>
            <SellersTable sellers={pageRows} loading={loading} actions={actions} />
            {!loading && (
              <UsersPagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={filtered.length}
                onChange={setPage}
                label="sellers"
              />
            )}
          </>
        )}
      </section>

      <SellerDetailsDialog
        seller={detailsSeller}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onViewListings={actions.onViewListings}
        onViewSales={actions.onViewSales}
      />

      <ReviewApplicationDialog
        seller={reviewSeller}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        onApprove={actions.onApprove}
        onReject={actions.onReject}
      />

      <ConfirmSellerActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        seller={confirmSeller}
        action={pending?.action ?? 'approve'}
        loading={busy}
        reason={reason}
        onReasonChange={setReason}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
