
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Eye,
  Loader2,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Truck,
  UserRound,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  confirmSale,
  getMySales,
  shipSale,
  type Order,
  type OrderDelivery,
  type OrderStatus,
} from '@/lib/api/orders'

type SalesResponse = {
  data: Order[]
  total: number
  totalPages: number
}

type StatusFilter =
  | 'all'
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

// Format price
function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format date
function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

// Status styles
function getStatusStyle(status: OrderStatus) {
  switch (status) {
    case 'pending':
      return 'bg-amber-50 text-amber-700 ring-amber-200'
    case 'confirmed':
      return 'bg-blue-50 text-blue-700 ring-blue-200'
    case 'shipped':
      return 'bg-violet-50 text-violet-700 ring-violet-200'
    case 'delivered':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    case 'cancelled':
      return 'bg-red-50 text-red-700 ring-red-200'
    case 'refunded':
      return 'bg-slate-100 text-slate-700 ring-slate-200'
    default:
      return 'bg-slate-100 text-slate-700 ring-slate-200'
  }
}

function getPaymentStyle(status?: Order['paymentStatus']) {
  switch (status) {
    case 'paid':
      return 'bg-emerald-50 text-emerald-700'
    case 'refunded':
      return 'bg-slate-100 text-slate-700'
    case 'failed':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-amber-50 text-amber-700'
  }
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function getCustomerName(order: Order) {
  return (
    order.delivery?.fullName ||
    order.delivery?.name ||
    order.buyerName ||
    'Customer'
  )
}

function getDeliveryAddress(delivery?: OrderDelivery | null) {
  if (!delivery) return 'No delivery address provided'

  return [
    delivery.address,
    delivery.area,
    delivery.district,
    delivery.division,
    delivery.city,
    delivery.postalCode,
  ]
    .filter(Boolean)
    .join(', ') || 'No delivery address provided'
}

// Loading skeleton
function SalesSkeleton() {
  return (
    <div className="space-y-5">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5"
        >
          <div className="flex gap-4">
            <div className="h-20 w-20 rounded-xl bg-gray-200" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-1/3 rounded bg-gray-200" />
              <div className="h-3 w-1/2 rounded bg-gray-200" />
              <div className="h-3 w-1/4 rounded bg-gray-200" />
            </div>
          </div>
          <div className="mt-5 h-10 rounded-lg bg-gray-100" />
        </div>
      ))}
    </div>
  )
}

// Summary card
function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName,
}: {
  title: string
  value: number
  description: string
  icon: React.ElementType
  iconClassName: string
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>

        <div className={cn('rounded-xl p-3', iconClassName)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}

// Delivery information
function DeliveryDetails({
  delivery,
}: {
  delivery?: OrderDelivery | null
}) {
  if (!delivery) {
    return (
      <p className="text-sm text-gray-500">
        Delivery information is not available.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
        <div>
          <p className="text-xs text-gray-500">Recipient name</p>
          <p className="text-sm font-medium text-gray-900">
            {delivery.fullName || delivery.name || 'Not provided'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
        <div>
          <p className="text-xs text-gray-500">Phone number</p>
          <p className="text-sm font-medium text-gray-900">
            {delivery.phone || 'Not provided'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
        <div>
          <p className="text-xs text-gray-500">Email address</p>
          <p className="break-all text-sm font-medium text-gray-900">
            {delivery.email || 'Not provided'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
        <div>
          <p className="text-xs text-gray-500">Delivery address</p>
          <p className="text-sm font-medium leading-6 text-gray-900">
            {getDeliveryAddress(delivery)}
          </p>
        </div>
      </div>

      {delivery.instructions && (
        <div className="rounded-xl bg-gray-50 p-3">
          <p className="text-xs font-medium text-gray-500">
            Delivery instructions
          </p>
          <p className="mt-1 text-sm text-gray-700">
            {delivery.instructions}
          </p>
        </div>
      )}
    </div>
  )
}

// Order details modal
function OrderDetailsModal({
  order,
  onClose,
}: {
  order: Order
  onClose: () => void
}) {
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sales-order-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <div>
            <h2
              id="sales-order-details-title"
              className="text-lg font-bold text-gray-900"
            >
              Order Details
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Order #{order.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-5">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
              {order.image ? (
                <Image
                  src={order.image}
                  alt={order.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Package className="h-8 w-8 text-gray-400" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900">{order.title}</h3>

              <p className="mt-2 text-lg font-bold text-gray-900">
                {formatPrice(order.total)}
              </p>

              <div className="mt-2 flex flex-wrap gap-2">
                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                    getStatusStyle(order.status),
                  )}
                >
                  {formatStatus(order.status)}
                </span>

                <span
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-medium',
                    getPaymentStyle(order.paymentStatus),
                  )}
                >
                  Payment: {formatStatus(order.paymentStatus || 'unpaid')}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <h3 className="mb-4 font-semibold text-gray-900">
              Buyer Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Buyer name</p>
                <p className="mt-1 text-sm font-medium text-gray-900">
                  {getCustomerName(order)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Order date</p>
                <p className="mt-1 text-sm font-medium text-gray-900">
                  {order.createdAt
                    ? formatDate(order.createdAt)
                    : 'Not available'}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <h3 className="mb-4 font-semibold text-gray-900">
              Delivery Information
            </h3>

            <DeliveryDetails delivery={order.delivery} />
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 px-5 py-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}

// Main seller sales page
export default function SellerSalesPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const loadOrders = useCallback(async () => {
    try {
      setError(null)
      setLoading(true)

      const response = (await getMySales(
        page,
        statusFilter === 'all' ? undefined : statusFilter,
      )) as SalesResponse

      setOrders(response.data || [])
      setTotal(response.total || 0)
      setTotalPages(Math.max(response.totalPages || 1, 1))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load your sales.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) void loadOrders()
    })
    return () => {
      cancelled = true
    }
  }, [loadOrders, reloadKey])

  const summary = useMemo(
    () => ({
      total,
      pending: orders.filter(
        (order) =>
          order.status === 'pending' && order.paymentStatus === 'paid',
      ).length,
      shipped: orders.filter((order) => order.status === 'shipped').length,
      delivered: orders.filter((order) => order.status === 'delivered').length,
    }),
    [orders, total],
  )

  function handleFilterChange(value: StatusFilter) {
    setStatusFilter(value)
    setPage(1)
  }

  async function handleConfirmOrder(order: Order) {
    try {
      setBusyOrderId(order.id)

      const result = await confirmSale(order.id)

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? result.order : item,
        ),
      )

      if (selectedOrder?.id === order.id) {
        setSelectedOrder(result.order)
      }

      toast.success('Order confirmed successfully.')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not confirm this order.',
      )
    } finally {
      setBusyOrderId(null)
    }
  }

  async function handleShipOrder(order: Order) {
    try {
      setBusyOrderId(order.id)

      const result = await shipSale(order.id)

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? result.order : item,
        ),
      )

      if (selectedOrder?.id === order.id) {
        setSelectedOrder(result.order)
      }

      toast.success('Order marked as shipped.')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not update this order.',
      )
    } finally {
      setBusyOrderId(null)
    }
  }

  function handleRefresh() {
    setRefreshing(true)
    setReloadKey((current) => current + 1)
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            My Sales
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer orders and track your sales.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="w-full sm:w-auto"
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Orders"
          value={summary.total}
          description="Orders in your sales"
          icon={Package}
          iconClassName="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          title="Awaiting Confirmation"
          value={summary.pending}
          description="Paid orders waiting for you"
          icon={Clock3}
          iconClassName="bg-amber-50 text-amber-600"
        />

        <SummaryCard
          title="Shipped Orders"
          value={summary.shipped}
          description="Orders on the way"
          icon={Truck}
          iconClassName="bg-violet-50 text-violet-600"
        />

        <SummaryCard
          title="Delivered Orders"
          value={summary.delivered}
          description="Successfully delivered"
          icon={CheckCircle2}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Orders section */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Customer Orders</h2>
            <p className="mt-1 text-sm text-gray-500">
              Review and process your customer orders.
            </p>
          </div>

          <div className="w-full sm:w-52">
            <label htmlFor="sales-status-filter" className="sr-only">
              Filter orders by status
            </label>

            <select
              id="sales-status-filter"
              value={statusFilter}
              onChange={(event) =>
                handleFilterChange(event.target.value as StatusFilter)
              }
              className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <SalesSkeleton />
          ) : error ? (
            <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-red-500" />

              <h3 className="mt-3 font-semibold text-gray-900">
                Unable to load sales
              </h3>

              <p className="mx-auto mt-1 max-w-md text-sm text-gray-600">
                {error}
              </p>

              <Button
                className="mt-4"
                variant="outline"
                onClick={handleRefresh}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try again
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                <Package className="h-7 w-7 text-gray-400" />
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                No orders found
              </h3>

              <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
                {statusFilter === 'all'
                  ? 'You have not received any customer orders yet.'
                  : `There are no ${statusFilter} orders right now.`}
              </p>

              {statusFilter !== 'all' && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => handleFilterChange('all')}
                >
                  View all orders
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isBusy = busyOrderId === order.id

                const canConfirm =
                  order.status === 'pending' &&
                  order.paymentStatus === 'paid'

                const canShip =
                  order.status === 'confirmed' &&
                  order.paymentStatus === 'paid'

                return (
                  <article
                    key={order.id}
                    className="rounded-xl border border-gray-200 p-4 transition hover:border-gray-300 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                      {/* Product image */}
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        {order.image ? (
                          <Image
                            src={order.image}
                            alt={order.title}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Order information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row">
                          <div className="min-w-0">
                            <h3 className="truncate font-semibold text-gray-900">
                              {order.title}
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                              Order ID: {order.id}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                                getStatusStyle(order.status),
                              )}
                            >
                              {formatStatus(order.status)}
                            </span>

                            <span
                              className={cn(
                                'rounded-full px-2.5 py-1 text-xs font-medium',
                                getPaymentStyle(order.paymentStatus),
                              )}
                            >
                              {formatStatus(order.paymentStatus || 'unpaid')}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
                          <div className="flex items-center gap-2 text-gray-600">
                            <UserRound className="h-4 w-4 shrink-0 text-gray-400" />
                            <span className="truncate">
                              {getCustomerName(order)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-gray-600">
                            <CalendarDays className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>
                              {order.createdAt
                                ? formatDate(order.createdAt)
                                : 'Date unavailable'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 font-semibold text-gray-900">
                            <CreditCard className="h-4 w-4 shrink-0 text-gray-400" />
                            <span>{formatPrice(order.total)}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Button>

                          {canConfirm && (
                            <Button
                              size="sm"
                              onClick={() => handleConfirmOrder(order)}
                              disabled={isBusy}
                            >
                              {isBusy ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                              )}
                              Confirm Order
                            </Button>
                          )}

                          {canShip && (
                            <Button
                              size="sm"
                              onClick={() => handleShipOrder(order)}
                              disabled={isBusy}
                            >
                              {isBusy ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              ) : (
                                <Truck className="mr-2 h-4 w-4" />
                              )}
                              Mark as Shipped
                            </Button>
                          )}

                          {order.status === 'shipped' && (
                            <span className="text-xs text-violet-700">
                              Waiting for buyer to confirm delivery.
                            </span>
                          )}

                          {order.status === 'delivered' && (
                            <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" />
                              Order completed
                            </span>
                          )}

                          {order.status === 'pending' &&
                            order.paymentStatus !== 'paid' && (
                              <span className="text-xs text-amber-700">
                                Waiting for successful payment.
                              </span>
                            )}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1),
                    )
                  }
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Details modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  )
}
