import { BadgeDollarSignIcon, ClockIcon, ReceiptTextIcon, XCircleIcon } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import type { TransactionStats } from '@/lib/api/transactions'
import { cn } from '@/lib/utils'

import { formatMoney } from './transaction-ui'

export default function TransactionsStats({ stats, loading }: { stats: TransactionStats | null; loading: boolean }) {
  const cards = [
    {
      label: 'Total Transactions',
      value: (stats?.total ?? 0).toLocaleString(),
      hint: `${stats?.successRate ?? 0}% success rate`,
      icon: ReceiptTextIcon,
      tone: 'bg-primary-50 text-primary-700',
    },
    {
      label: 'Total Revenue',
      value: formatMoney(stats?.totalRevenue ?? 0),
      hint: `${formatMoney(stats?.refundedAmount ?? 0)} refunded`,
      icon: BadgeDollarSignIcon,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pending Payments',
      value: (stats?.pending ?? 0).toLocaleString(),
      hint: `${formatMoney(stats?.pendingAmount ?? 0)} awaiting`,
      icon: ClockIcon,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Failed Payments',
      value: (stats?.failed ?? 0).toLocaleString(),
      hint: 'Cancelled or expired',
      icon: XCircleIcon,
      tone: 'bg-rose-50 text-rose-700',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map(({ label, value, hint, icon: Icon, tone }) => (
        <div key={label} className="flex items-start gap-3.5 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
          <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', tone)}>
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-ink-500">{label}</p>
            {loading ? (
              <Skeleton className="mt-1.5 h-7 w-24" />
            ) : (
              <p className="mt-1 truncate font-heading text-xl font-bold tabular-nums text-ink-900 sm:text-2xl">
                {value}
              </p>
            )}
            {!loading && <p className="mt-0.5 truncate text-xs text-ink-500">{hint}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}