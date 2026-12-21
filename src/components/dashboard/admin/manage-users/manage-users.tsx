
'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlertIcon, SearchIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import ConfirmStatusDialog from './confirm-status-dialog'
import {
  DEFAULT_FILTERS,
  type AdminUser,
  type UserActionHandlers,
  type UserFilters,
} from './types'
import UserDetailsDialog from './user-details-dialog'
import UsersFilters from './users-filters'
import UsersPagination from './users-pagination'
import UsersStats from './users-stats'
import UsersTable, { UsersEmptyState } from './users-table'
import { useUsers } from './use-users'

const PAGE_SIZE = 10

const errorMessage = (e: unknown) =>
  e instanceof Error
    ? e.message
    : 'Something went wrong. Please try again.'

export default function ManageUsers() {
  const router = useRouter()

  const {
    users,
    loading,
    error,
    reload,
    banUser,
    unbanUser,
    promoteToSeller,
  } = useUsers()

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<UserFilters>(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const [confirm, setConfirm] = useState<{
    userId: string
    action: 'ban' | 'unban'
  } | null>(null)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  /* ------------------------------ filtering ------------------------------ */

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    const from = filters.joinedFrom
      ? new Date(`${filters.joinedFrom}T00:00:00`).getTime()
      : null

    const to = filters.joinedTo
      ? new Date(`${filters.joinedTo}T23:59:59.999`).getTime()
      : null

    return users
      .filter((u) => {
        if (
          q &&
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q)
        ) {
          return false
        }

        if (
          filters.role !== 'All' &&
          u.role !== filters.role.toLowerCase()
        ) {
          return false
        }

        if (
          filters.accountStatus !== 'All' &&
          u.banned !== (filters.accountStatus === 'Banned')
        ) {
          return false
        }

        if (
          filters.sellerStatus !== 'All' &&
          u.sellerStatus !== filters.sellerStatus.toLowerCase()
        ) {
          return false
        }

        const joined = new Date(u.createdAt).getTime()

        if (from !== null && joined < from) return false
        if (to !== null && joined > to) return false

        return true
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      )
  }, [users, search, filters])

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE),
  )

  const currentPage = Math.min(page, totalPages)

  const pageRows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const hasActiveFilters =
    search.trim() !== '' ||
    (Object.keys(DEFAULT_FILTERS) as (keyof UserFilters)[]).some(
      (key) => filters[key] !== DEFAULT_FILTERS[key],
    )

  const resetView = () => {
    setPage(1)
    setSelected(new Set())
  }

  const changeSearch = (value: string) => {
    setSearch(value)
    resetView()
  }

  const changeFilters = (patch: Partial<UserFilters>) => {
    setFilters((current) => ({
      ...current,
      ...patch,
    }))

    resetView()
  }

  const resetFilters = () => {
    setSearch('')
    setFilters(DEFAULT_FILTERS)
    resetView()
  }

  /* ------------------------------ selection ------------------------------ */

  const toggleOne = (id: string) =>
    setSelected((previous) => {
      const next = new Set(previous)

      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }

      return next
    })

  const toggleAllOnPage = (checked: boolean) =>
    setSelected((previous) => {
      const next = new Set(previous)

      pageRows.forEach((user) => {
        if (checked) {
          next.add(user.id)
        } else {
          next.delete(user.id)
        }
      })

      return next
    })

  /* ------------------------------- actions ------------------------------- */

  const detailsUser =
    users.find((user) => user.id === detailsId) ?? null

  const confirmUser =
    users.find((user) => user.id === confirm?.userId) ?? null

  const openDetails = (user: AdminUser) => {
    setDetailsId(user.id)
    setDetailsOpen(true)
  }

  /**
   * Admin: View a specific buyer's order history.
   * The Admin Orders page reads userId from the URL.
   */
  const openOrders = (user: AdminUser) => {
    if (!user.id) {
      toast.error('User ID is missing.')
      return
    }

    router.push(
      `/dashboard/admin/orders?userId=${encodeURIComponent(user.id)}`,
    )
  }

  /**
   * Admin: Open all orders belonging to a specific seller.
   */
  const openSellerSales = (seller: AdminUser) => {
    if (!seller.id) {
      toast.error('Seller ID is missing.')
      return
    }

    router.push(
      `/dashboard/admin/orders?sellerId=${encodeURIComponent(seller.id)}`,
    )
  }

  const askConfirm = (
    user: AdminUser,
    action: 'ban' | 'unban',
  ) => {
    setConfirm({
      userId: user.id,
      action,
    })

    setConfirmOpen(true)
  }

  const handlePromote = async (user: AdminUser) => {
    try {
      await promoteToSeller(user.id)

      toast.success(`${user.name} is now a seller.`)
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const handleConfirm = async () => {
    if (!confirm || !confirmUser) return

    setBusy(true)

    try {
      if (confirm.action === 'ban') {
        await banUser(confirmUser.id)

        toast.success(`${confirmUser.name} has been banned.`)
      } else {
        await unbanUser(confirmUser.id)

        toast.success(`${confirmUser.name} has been unbanned.`)
      }

      setConfirmOpen(false)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const actions: UserActionHandlers = {
    onViewDetails: openDetails,
    onViewOrders: openOrders,
    onPromote: handlePromote,
    onBan: (user) => askConfirm(user, 'ban'),
    onUnban: (user) => askConfirm(user, 'unban'),
  }

  /* -------------------------------- render ------------------------------- */

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0F1F2E]">
              Manage Users
            </h2>

            <Badge variant="secondary" className="font-medium">
              {loading
                ? 'Loading...'
                : `${users.length.toLocaleString()} total users`}
            </Badge>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage, monitor, and control all registered platform accounts.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <Input
            type="search"
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users by name or email"
            className="bg-white pl-9"
          />
        </div>
      </header>

      <UsersStats users={users} loading={loading} />

      <UsersFilters
        filters={filters}
        onChange={changeFilters}
        onReset={resetFilters}
        canReset={hasActiveFilters}
      />

      {/* Table card */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {selected.size > 0 && (
          <div className="flex items-center justify-between border-b border-slate-200 bg-[#167D76]/5 px-4 py-2.5 text-sm">
            <span className="font-medium text-[#0F1F2E]">
              {selected.size} selected
            </span>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelected(new Set())}
            >
              Clear selection
            </Button>
          </div>
        )}

        {error ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <CircleAlertIcon className="h-7 w-7" aria-hidden />
            </span>

            <h3 className="mt-4 text-base font-semibold text-[#0F1F2E]">
              Couldn&apos;t load users
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {error}
            </p>

            <Button
              type="button"
              onClick={reload}
              className="mt-5 bg-[#167D76] text-white hover:bg-[#0F635D]"
            >
              Try again
            </Button>
          </div>
        ) : !loading && filtered.length === 0 ? (
          <UsersEmptyState
            filtered={users.length > 0}
            onReset={resetFilters}
          />
        ) : (
          <>
            <UsersTable
              users={pageRows}
              loading={loading}
              selected={selected}
              onToggle={toggleOne}
              onToggleAll={toggleAllOnPage}
              actions={actions}
            />

            {!loading && (
              <UsersPagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={filtered.length}
                onChange={setPage}
              />
            )}
          </>
        )}
      </section>

      <UserDetailsDialog
        user={detailsUser}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onViewOrders={openOrders}
      />

      <ConfirmStatusDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        user={confirmUser}
        action={confirm?.action ?? 'ban'}
        loading={busy}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
