'use client'

import { CircleAlertIcon } from 'lucide-react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import type { AnalyticsRange, AnalyticsResponse } from '@/lib/api/transactions'
import { cn } from '@/lib/utils'

import { formatMoney } from './transaction-ui'

const RANGES: { value: AnalyticsRange; label: string; title: string }[] = [
  { value: 'daily', label: 'Daily', title: 'Last 30 days' },
  { value: 'weekly', label: 'Weekly', title: 'Last 12 weeks' },
  { value: 'monthly', label: 'Monthly', title: 'Last 12 months' },
]

const config = { revenue: { label: 'Revenue (৳)', color: '#167d76' } } satisfies ChartConfig

const compact = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))

type Props = {
  range: AnalyticsRange
  onRangeChange: (range: AnalyticsRange) => void
  data: AnalyticsResponse | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

export default function RevenueAnalytics({ range, onRangeChange, data, loading, error, onRetry }: Props) {
  const active = RANGES.find((r) => r.value === range)!
  const summary = data?.summary

  const tiles = [
    { label: 'Revenue', value: formatMoney(summary?.revenue ?? 0) },
    { label: 'Successful payments', value: (summary?.payments ?? 0).toLocaleString() },
    { label: 'Average payment', value: formatMoney(summary?.averagePayment ?? 0) },
    { label: 'Refunded', value: formatMoney(summary?.refundedAmount ?? 0) },
  ]

  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink-900">Revenue overview</h2>
          <p className="text-xs text-ink-500">{active.title}</p>
        </div>

        <div role="group" aria-label="Revenue range" className="flex gap-1 rounded-xl border border-ink-200 bg-ink-50 p-1">
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={range === item.value}
              onClick={() => onRangeChange(item.value)}
              className={cn(
                'h-8 rounded-lg px-3 text-xs font-semibold transition-colors sm:text-sm',
                range === item.value ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl bg-ink-50/80 px-3.5 py-3">
            <p className="text-xs text-ink-500">{tile.label}</p>
            {loading ? (
              <Skeleton className="mt-1.5 h-5 w-20" />
            ) : (
              <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-ink-900 sm:text-base">{tile.value}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4">
        {error ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <CircleAlertIcon className="h-7 w-7 text-rose-600" aria-hidden />
            <p className="mt-2 text-sm text-ink-500">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRetry} className="mt-3">
              Try again
            </Button>
          </div>
        ) : loading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : (
          <ChartContainer config={config} className="aspect-auto h-64 w-full justify-start">
            <LineChart data={data?.series ?? []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
              <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={compact} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="var(--color-revenue)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ChartContainer>
        )}
      </div>
    </section>
  )
}