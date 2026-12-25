
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlertIcon,
  ClipboardListIcon,
  ImageOff,
  Loader2Icon,
  Search,
  Truck,
} from 'lucide-react'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { markAdminOrderDelivered } from '@/lib/actions/orders'
import {
  getAdminOrders,
  type AdminOrdersStats,
  type Order,
} from '@/lib/api/orders'
import { cn } from '@/lib/utils'

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'cancelled', label: 'Cancelled' },
] as const

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-primary-50 text-primary-800 ring-primary-200',
  confirmed: 'bg-blue-50 text-blue-800 ring-blue-200',
  shipped: 'bg-violet-50 text-violet-800 ring-violet-200',
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  refunded: 'bg-amber-50 text-amber-800 ring-amber-200',
  cancelled: 'bg-ink-100 text-ink-700 ring-ink-200',
}

const errorMessage = (e: unknown) =>
  e instanceof Error
    ? e.message
    : 'Something went wrong. Please try again.'

const INITIAL_STATS: AdminOrdersStats = {
  total: 0,
  pending: 0,
  paid: 0,
  confirmed: 0,
  shipped: 0,
  delivered: 0,
  cancelled: 0,
  refunded: 0,
}

type OwnerFilters = {
  userId: string
  sellerId: string
}

export default function ManageOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [stats, setStats] = useState<AdminOrdersStats>(INITIAL_STATS)

  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  // Read buyer/seller filters from the URL.
  const [ownerFilters, setOwnerFilters] = useState<OwnerFilters>({
    userId: '',
    sellerId: '',
  })

  const [filtersReady, setFiltersReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      const params = new URLSearchParams(window.location.search)

      setOwnerFilters({
        userId: params.get('userId')?.trim() ?? '',
        sellerId: params.get('sellerId')?.trim() ?? '',
      })

      setFiltersReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Debounced search.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 250)

    return () => clearTimeout(timer)
  }, [searchInput])

  // Fetch orders with status, search, buyer and seller filters.
  useEffect(() => {
    if (!filtersReady) return

    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return

      setLoading(true)
      setLoadError(null)

      getAdminOrders({
        page,
        status: statusFilter,
        search,
        userId: ownerFilters.userId,
        sellerId: ownerFilters.sellerId,
      })
        .then((res) => {
          if (cancelled) return

          setOrders(res.data)
          setStats(res.stats)
          setTotalPages(res.totalPages)
        })
        .catch((e: unknown) => {
          if (!cancelled) {
            setLoadError(errorMessage(e))
          }
        })
        .finally(() => {
          if (!cancelled) {
            setLoading(false)
          }
        })
    })

    return () => {
      cancelled = true
    }
  }, [
    page,
    statusFilter,
    search,
    reloadKey,
    filtersReady,
    ownerFilters.userId,
    ownerFilters.sellerId,
  ])

  const handleMarkDelivered = async (order: Order) => {
    if (updatingId) return

    setUpdatingId(order.id)

    try {
      const { order: updated } = await markAdminOrderDelivered(order.id)

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: updated.status,
                deliveredAt: updated.deliveredAt,
              }
            : item,
        ),
      )

      toast.success('Order marked as delivered', {
        description: order.title,
      })

      // Status-scoped stats and the current list may both change after delivery.
      setReloadKey((k) => k + 1)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setUpdatingId(null)
    }
  }

  const ownerFilterActive = Boolean(
    ownerFilters.userId || ownerFilters.sellerId,
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <header>
        <p className="text-sm font-semibold text-secondary-700">
          Marketplace
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">
          Manage Orders
        </h1>

        <p className="mt-1 text-sm text-ink-500">
          {ownerFilters.userId
            ? 'Showing orders purchased by the selected user.'
            : ownerFilters.sellerId
              ? 'Showing sales belonging to the selected seller.'
              : 'Monitor buyer purchases, seller fulfilment, and delivery status across Bechedaw.'}
        </p>
      </header>

      {/* Active owner filter */}
      {ownerFilterActive && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary-200 bg-primary-50/50 px-4 py-3">
          <div className="text-sm text-ink-700">
            <span className="font-semibold">
              {ownerFilters.userId ? 'Buyer filter active' : 'Seller filter active'}
            </span>

            <p className="mt-0.5 break-all text-xs text-ink-500">
              {ownerFilters.userId || ownerFilters.sellerId}
            </p>
          </div>

          <Link
            href="/dashboard/admin/orders"
            className="text-sm font-semibold text-primary-800 hover:underline"
          >
            View all orders
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total orders',
            value: stats.total,
            tone: 'text-ink-900',
          },
          {
            label: 'Paid orders',
            value: stats.paid,
            tone: 'text-primary-800',
          },
          {
            label: 'Delivered',
            value: stats.delivered,
            tone: 'text-emerald-700',
          },
          {
            label: 'Refunded',
            value: stats.refunded,
            tone: 'text-amber-700',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs"
          >
            <p className="text-xs font-medium text-ink-500">
              {stat.label}
            </p>

            <p
              className={cn(
                'mt-1.5 font-heading text-2xl font-bold tabular-nums',
                stat.tone,
              )}
            >
              {stats.total === 0 && loading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters and search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter orders by status"
          className="flex flex-wrap gap-2"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value

            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatusFilter(tab.value)
                  setPage(1)
                }}
                className={cn(
                  'h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:text-sm',
                  active
                    ? 'border-primary-700 bg-primary-700 text-white'
                    : 'border-ink-200 bg-white text-ink-700 hover:border-primary-700 hover:text-primary-800',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden
          />

          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search item, buyer, district..."
            aria-label="Search orders"
            className="h-10 rounded-xl border-ink-200 bg-ink-50/70 pl-9 text-sm"
          />
        </div>
      </div>

      {/* Loading, error, empty and orders */}
      {loading ? (
        <div
          className="space-y-3"
          role="status"
          aria-live="polite"
        >
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-ink-100 bg-white p-4"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 rounded-xl" />

                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3.5 w-1/3" />
                </div>

                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            </div>
          ))}

          <span className="sr-only">Loading orders...</span>
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <CircleAlertIcon
            className="mx-auto h-8 w-8 text-rose-600"
            aria-hidden
          />

          <h2 className="mt-3 text-lg font-semibold text-ink-900">
            Couldn&apos;t load orders
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            {loadError}
          </p>

          <Button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-5"
          >
            Try again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <ClipboardListIcon className="h-7 w-7" aria-hidden />
          </span>

          <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">
            No orders match this view
          </h2>

          <p className="mt-1 max-w-sm text-sm text-ink-500">
            {ownerFilters.userId
              ? 'This buyer has no matching orders.'
              : ownerFilters.sellerId
                ? 'This seller has no matching sales.'
                : 'Try clearing your search or selecting a different order status.'}
          </p>

          {ownerFilterActive && (
            <Link
              href="/dashboard/admin/orders"
              className="mt-4 text-sm font-semibold text-primary-800 hover:underline"
            >
              View all orders
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Orders table */}
          <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-ink-100 bg-ink-50/80 text-xs font-semibold text-ink-600">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">Item</th>
                    <th scope="col" className="px-4 py-3.5">Buyer</th>
                    <th scope="col" className="px-4 py-3.5">Seller</th>
                    <th scope="col" className="px-4 py-3.5">Amount</th>
                    <th scope="col" className="px-4 py-3.5">Status</th>
                    <th scope="col" className="px-4 py-3.5">Date</th>
                    <th scope="col" className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-ink-100">
                  {orders.map((order) => {
                    const badgeClass =
                      STATUS_BADGE[order.status] ??
                      'bg-ink-100 text-ink-700 ring-ink-200'

                    const isPaid =
                      order.paymentStatus === 'paid' &&
                      ['pending', 'confirmed', 'shipped'].includes(order.status)

                    const isDelivered = order.status === 'delivered'
                    const busy = updatingId === order.id

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-ink-50/40"
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-50 ring-1 ring-ink-100">
                              {order.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={order.image}
                                  alt={order.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ImageOff
                                  className="h-4 w-4 text-ink-300"
                                  aria-hidden
                                />
                              )}
                            </div>

                            <div className="min-w-0">
                              <Link
                                href={`/browse-listings/${order.listingId}`}
                                className="block max-w-[210px] truncate font-semibold text-ink-900 hover:text-primary-800"
                              >
                                {order.title}
                              </Link>

                              {order.delivery?.district && (
                                <p className="text-xs text-ink-500">
                                  {order.delivery.district}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 font-medium text-ink-800">
                          {order.buyerName ?? 'Buyer'}
                        </td>

                        <td className="px-4 py-3.5 text-ink-700">
                          {order.sellerName ?? 'Seller'}
                        </td>

                        <td className="px-4 py-3.5 font-bold tabular-nums text-ink-900">
                          {formatPrice(order.total)}
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1',
                              badgeClass,
                            )}
                          >
                            {order.status}
                          </span>

                          {order.paymentStatus && (
                            <p className="mt-1 text-[11px] capitalize text-ink-400">
                              Payment: {order.paymentStatus}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-xs text-ink-500">
                          {order.createdAt
                            ? formatDate(order.createdAt)
                            : '—'}
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          {isPaid && !isDelivered ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={busy || Boolean(updatingId)}
                              onClick={() => handleMarkDelivered(order)}
                              className="h-8 rounded-lg bg-primary-700 px-3 text-xs font-semibold text-white hover:bg-primary-900"
                            >
                              {busy ? (
                                <Loader2Icon
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden
                                />
                              ) : (
                                <Truck
                                  className="h-3.5 w-3.5"
                                  aria-hidden
                                />
                              )}

                              {busy ? 'Updating...' : 'Mark delivered'}
                            </Button>
                          ) : isDelivered ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden
                              />
                              Delivered
                            </span>
                          ) : (
                            <span className="text-xs text-ink-400">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Admin orders pagination"
              className="flex items-center justify-between pt-1"
            >
              <p className="text-xs text-ink-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 rounded-lg"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                  Previous
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 rounded-lg"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
