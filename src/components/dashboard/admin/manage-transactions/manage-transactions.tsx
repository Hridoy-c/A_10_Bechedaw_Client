'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { CircleAlertIcon, DownloadIcon, Loader2Icon, RefreshCwIcon } from 'lucide-react'

import UsersPagination from '@/components/dashboard/admin/manage-users/users-pagination'
import { Button } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { refundTransaction } from '@/lib/actions/transactions'
import {
  getTransactionAnalytics,
  getTransactions,
  type AnalyticsRange,
  type AnalyticsResponse,
  type PaymentStatus,
  type Transaction,
  type TransactionStats,
} from '@/lib/api/transactions'

import RefundDialog from './refund-dialog'
import RevenueAnalytics from './revenue-analytics'
import StatusOverview from './status-overview'
import TransactionDetailsDialog from './transaction-details-dialog'
import { downloadTransactionsCsv } from './transaction-ui'
import TransactionsFilters, { DEFAULT_FILTERS, type Filters } from './transactions-filters'
import TransactionsStats from './transactions-stats'
import TransactionsTable, { TransactionsEmptyState } from './transactions-table'

const PAGE_SIZE = 10
const MAX_EXPORT_PAGES = 20

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.')

export default function ManageTransactions() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(filters.search)

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState<TransactionStats | null>(null)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [range, setRange] = useState<AnalyticsRange>('monthly')
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState<string | null>(null)

  const [reloadKey, setReloadKey] = useState(0)
  const [exporting, setExporting] = useState(false)

  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [refundTarget, setRefundTarget] = useState<Transaction | null>(null)
  const [refundReason, setRefundReason] = useState('')
  const [refunding, setRefunding] = useState(false)

  const query = {
    search: debouncedSearch.trim(),
    status: filters.status,
    method: filters.method,
    from: filters.from,
    to: filters.to,
    sort: filters.sort,
  }

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)

      getTransactions({ ...query, page, limit: PAGE_SIZE })
        .then((res) => {
          if (cancelled) return
          setTransactions(res.data)
          setStats(res.stats)
          setTotal(res.total)
        })
        .catch((e: unknown) => {
          if (cancelled) return
          setTransactions([])
          setTotal(0)
          setError(errorMessage(e))
        })
        .finally(() => !cancelled && setLoading(false))
    })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.search, query.status, query.method, query.from, query.to, query.sort, page, reloadKey])

  useEffect(() => {
    let cancelled = false

    queueMicrotask(() => {
      if (cancelled) return
      setAnalyticsLoading(true)
      setAnalyticsError(null)

      getTransactionAnalytics(range)
        .then((res) => !cancelled && setAnalytics(res))
        .catch((e: unknown) => !cancelled && setAnalyticsError(errorMessage(e)))
        .finally(() => !cancelled && setAnalyticsLoading(false))
    })

    return () => {
      cancelled = true
    }
  }, [range, reloadKey])

  const hasFilters = (Object.keys(DEFAULT_FILTERS) as (keyof Filters)[]).some((k) => filters[k] !== DEFAULT_FILTERS[k])

  const changeFilters = (patch: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(1)
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    setPage(1)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const rows: Transaction[] = []
      let current = 1
      let totalPages = 1

      do {
        const res = await getTransactions({ ...query, page: current, limit: 500 })
        rows.push(...res.data)
        totalPages = res.totalPages
        current += 1
      } while (current <= totalPages && current <= MAX_EXPORT_PAGES)

      if (rows.length === 0) {
        toast.info('Nothing to export', { description: 'No transactions match the current filters.' })
        return
      }
      downloadTransactionsCsv(rows)
      toast.success('Transactions exported', { description: `${rows.length} rows saved as CSV.` })
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setExporting(false)
    }
  }

  const handleConfirmRefund = async () => {
    if (!refundTarget) return
    setRefunding(true)
    try {
      await refundTransaction(refundTarget.id, refundReason)
      toast.success('Refund processed', { description: `${refundTarget.transactionId} was refunded through Stripe.` })
      setRefundTarget(null)
      setRefundReason('')
      setReloadKey((k) => k + 1)
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setRefunding(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-secondary-700">Marketplace</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">Manage Transactions</h1>
          <p className="mt-1 text-sm text-ink-500">Monitor marketplace payments, transactions, and refunds.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setReloadKey((k) => k + 1)} disabled={loading}>
            <RefreshCwIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden />
            Refresh
          </Button>
          <Button
            type="button"
            onClick={handleExport}
            disabled={exporting || loading}
            className="bg-primary-700 text-white hover:bg-primary-900"
          >
            {exporting ? <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden /> : <DownloadIcon className="h-4 w-4" aria-hidden />}
            {exporting ? 'Exporting...' : 'Export Transactions'}
          </Button>
        </div>
      </header>

      <TransactionsStats stats={stats} loading={loading && !stats} />

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <RevenueAnalytics
          range={range}
          onRangeChange={setRange}
          data={analytics}
          loading={analyticsLoading}
          error={analyticsError}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
        <StatusOverview
          stats={stats}
          loading={loading && !stats}
          onSelect={(status: PaymentStatus) => changeFilters({ status })}
        />
      </div>

      <TransactionsFilters filters={filters} onChange={changeFilters} onReset={resetFilters} canReset={hasFilters} />

      <section className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xs">
        {error ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <CircleAlertIcon className="h-7 w-7" aria-hidden />
            </span>
            <h3 className="mt-4 text-base font-semibold text-ink-900">Couldn&apos;t load transactions</h3>
            <p className="mt-1 max-w-sm text-sm text-ink-500">{error}</p>
            <Button type="button" onClick={() => setReloadKey((k) => k + 1)} className="mt-5">
              Try again
            </Button>
          </div>
        ) : !loading && transactions.length === 0 ? (
          <TransactionsEmptyState filtered={hasFilters} onReset={resetFilters} />
        ) : (
          <>
            <TransactionsTable transactions={transactions} loading={loading} onView={(t) => setDetailsId(t.id)} />
            {!loading && (
              <UsersPagination page={page} pageSize={PAGE_SIZE} total={total} onChange={setPage} label="transactions" />
            )}
          </>
        )}
      </section>

      <TransactionDetailsDialog
        transactionId={detailsId}
        onClose={() => setDetailsId(null)}
        onRefund={(t) => {
          setDetailsId(null)
          setRefundReason('')
          setRefundTarget(t)
        }}
      />

      <RefundDialog
        transaction={refundTarget}
        loading={refunding}
        reason={refundReason}
        onReasonChange={setRefundReason}
        onCancel={() => setRefundTarget(null)}
        onConfirm={handleConfirmRefund}
      />
    </div>
  )
}