'use client'

import { Pie, PieChart } from 'recharts'

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import type { PaymentStatus, TransactionStats } from '@/lib/api/transactions'

import { STATUS_META } from './transaction-ui'

const ORDER: PaymentStatus[] = ['paid', 'pending', 'failed', 'refunded']

const config = Object.fromEntries(
  ORDER.map((s) => [s, { label: STATUS_META[s].label, color: STATUS_META[s].color }]),
) satisfies ChartConfig

type Props = {
  stats: TransactionStats | null
  loading: boolean
  onSelect: (status: PaymentStatus) => void
}

export default function StatusOverview({ stats, loading, onSelect }: Props) {
  const total = stats?.total ?? 0
  const data = ORDER.map((status) => ({ status, count: stats?.[status] ?? 0, fill: STATUS_META[status].color }))

  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5">
      <h2 className="text-base font-semibold text-ink-900">Payment status</h2>
      <p className="text-xs text-ink-500">Select a status to filter the table</p>

      {loading ? (
        <Skeleton className="mx-auto mt-4 h-44 w-44 rounded-full" />
      ) : total === 0 ? (
        <p className="flex h-44 items-center justify-center text-sm text-ink-500">No payments yet.</p>
      ) : (
        <div className="relative mx-auto mt-2 h-48 w-48">
          <ChartContainer config={config} className="aspect-square h-full w-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="status" />} />
              <Pie data={data} dataKey="count" nameKey="status" innerRadius={58} outerRadius={84} paddingAngle={2} strokeWidth={0} />
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-2xl font-bold tabular-nums text-ink-900">{total.toLocaleString()}</span>
            <span className="text-xs text-ink-500">payments</span>
          </div>
        </div>
      )}

      <ul className="mt-3 grid grid-cols-2 gap-2">
        {data.map(({ status, count }) => {
          const percent = total ? Math.round((count / total) * 100) : 0
          return (
            <li key={status}>
              <button
                type="button"
                onClick={() => onSelect(status)}
                className="flex w-full items-center gap-2 rounded-xl border border-ink-100 px-3 py-2 text-left transition-colors hover:border-primary-600 hover:bg-primary-50/40"
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: STATUS_META[status].color }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-ink-700">{STATUS_META[status].label}</span>
                  <span className="block text-sm font-bold tabular-nums text-ink-900">
                    {count.toLocaleString()} <span className="text-xs font-normal text-ink-500">({percent}%)</span>
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}