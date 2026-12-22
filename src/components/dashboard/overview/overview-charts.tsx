'use client'

import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Pie, PieChart, XAxis, YAxis } from 'recharts'

import { formatPrice } from '@/components/public/listing-details/format'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { ListingTrendPoint, OrderTrendPoint, RevenueSeries } from '@/lib/api/overview'
import { cn } from '@/lib/utils'

import { EmptyBlock, Panel } from './overview-ui'

const compact = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))

/* ------------------------------ revenue overview --------------------------- */

const RANGES = [
  { value: 'daily', label: 'Daily', hint: 'Last 30 days' },
  { value: 'weekly', label: 'Weekly', hint: 'Last 12 weeks' },
  { value: 'monthly', label: 'Monthly', hint: 'Last 12 months' },
] as const

const revenueConfig = { revenue: { label: 'Revenue (৳)', color: '#167d76' } } satisfies ChartConfig

export function RevenuePanel({ series, className }: { series: RevenueSeries; className?: string }) {
  const [range, setRange] = useState<(typeof RANGES)[number]['value']>('monthly')
  const points = series[range]
  const active = RANGES.find((r) => r.value === range)!

  const revenue = points.reduce((sum, p) => sum + p.revenue, 0)
  const payments = points.reduce((sum, p) => sum + p.payments, 0)
  const empty = points.every((p) => p.revenue === 0 && p.payments === 0)

  return (
    <Panel
      className={className}
      title="Revenue overview"
      description={`${active.hint} · net revenue from verified payments (refunds excluded)`}
      action={
        <div role="group" aria-label="Revenue range" className="flex gap-1 rounded-xl border border-ink-200 bg-ink-50 p-1">
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={range === item.value}
              onClick={() => setRange(item.value)}
              className={cn(
                'h-8 rounded-lg px-3 text-xs font-semibold transition-colors sm:text-sm',
                range === item.value ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-ink-50/80 px-3.5 py-3">
          <p className="text-xs text-ink-500">Revenue</p>
          <p className="mt-0.5 truncate text-base font-bold tabular-nums text-ink-900">{formatPrice(revenue)}</p>
        </div>
        <div className="rounded-xl bg-ink-50/80 px-3.5 py-3">
          <p className="text-xs text-ink-500">Successful payments</p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-ink-900">{payments.toLocaleString('en-BD')}</p>
        </div>
      </div>

      {empty ? (
        <div className="mt-4">
          <EmptyBlock title="No revenue in this period" text="Successful payments will appear here once buyers complete checkout." />
        </div>
      ) : (
        <ChartContainer config={revenueConfig} className="mt-4 aspect-auto h-64 w-full justify-start">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
            <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={compact} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--color-revenue)"
              fill="var(--color-revenue)"
              fillOpacity={0.12}
              strokeWidth={2.5}
            />
          </AreaChart>
        </ChartContainer>
      )}
    </Panel>
  )
}

/* ------------------------------ order trends ------------------------------- */

const ordersConfig = {
  active: { label: 'Active', color: '#167d76' },
  delivered: { label: 'Delivered', color: '#059669' },
  inactive: { label: 'Cancelled / refunded', color: '#f58a07' },
} satisfies ChartConfig

export function OrdersBarPanel({
  data,
  className,
  title = 'Orders analytics',
  description = 'Orders placed in the last 14 days and their current status',
}: {
  data: OrderTrendPoint[]
  className?: string
  title?: string
  description?: string
}) {
  const empty = data.every((d) => d.orders === 0)

  return (
    <Panel title={title} description={description} className={className}>
      {empty ? (
        <EmptyBlock title="No orders in this period" text="Orders will appear here as buyers check out." />
      ) : (
        <ChartContainer config={ordersConfig} className="aspect-auto h-64 w-full justify-start">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
            <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="active" stackId="orders" fill="var(--color-active)" />
            <Bar dataKey="delivered" stackId="orders" fill="var(--color-delivered)" />
            <Bar dataKey="inactive" stackId="orders" fill="var(--color-inactive)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      )}
    </Panel>
  )
}

/* ----------------------------- listing trends ------------------------------ */

const listingsConfig = {
  approved: { label: 'Approved', color: '#059669' },
  pending: { label: 'Pending', color: '#d97706' },
  rejected: { label: 'Rejected', color: '#e11d48' },
  sold: { label: 'Sold', color: '#64748b' },
} satisfies ChartConfig

export function ListingTrendsPanel({
  data,
  className,
  title = 'Monthly listing trends',
  description = 'Listings created per month by current status (last 6 months)',
}: {
  data: ListingTrendPoint[]
  className?: string
  title?: string
  description?: string
}) {
  const empty = data.every((d) => d.listings === 0)

  return (
    <Panel title={title} description={description} className={className}>
      {empty ? (
        <EmptyBlock title="No listings in this period" text="New listings will appear here as sellers publish them." />
      ) : (
        <ChartContainer config={listingsConfig} className="aspect-auto h-64 w-full justify-start">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
            <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="approved" stackId="listings" fill="var(--color-approved)" />
            <Bar dataKey="pending" stackId="listings" fill="var(--color-pending)" />
            <Bar dataKey="rejected" stackId="listings" fill="var(--color-rejected)" />
            <Bar dataKey="sold" stackId="listings" fill="var(--color-sold)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      )}
    </Panel>
  )
}

/* -------------------------------- user growth ------------------------------- */

const growthConfig = { users: { label: 'New users', color: '#3fb8ac' } } satisfies ChartConfig

export function UserGrowthPanel({
  data,
  className,
}: {
  data: { label: string; users: number }[]
  className?: string
}) {
  const empty = data.every((d) => d.users === 0)

  return (
    <Panel title="User growth" description="New registrations per month (last 6 months)" className={className}>
      {empty ? (
        <EmptyBlock title="No new users yet" text="New account registrations will appear here." />
      ) : (
        <ChartContainer config={growthConfig} className="aspect-auto h-64 w-full justify-start">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="users"
              stroke="var(--color-users)"
              fill="var(--color-users)"
              fillOpacity={0.15}
              strokeWidth={2.5}
            />
          </AreaChart>
        </ChartContainer>
      )}
    </Panel>
  )
}

/* ---------------------------------- donut ---------------------------------- */

export type DonutItem = { key: string; label: string; value: number; color: string }

export function DonutPanel({
  title,
  description,
  items,
  centerLabel,
  className,
}: {
  title: string
  description?: string
  items: DonutItem[]
  centerLabel: string
  className?: string
}) {
  const total = items.reduce((sum, i) => sum + i.value, 0)
  const config = Object.fromEntries(
    items.map((i) => [i.key, { label: i.label, color: i.color }]),
  ) satisfies ChartConfig
  const data = items.map((i) => ({ key: i.key, value: i.value, fill: i.color }))

  return (
    <Panel title={title} description={description} className={className}>
      {total === 0 ? (
        <EmptyBlock title="Nothing to show yet" />
      ) : (
        <div className="relative mx-auto h-48 w-48">
          <ChartContainer config={config} className="aspect-square h-full w-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="key" />} />
              <Pie
                data={data}
                dataKey="value"
                nameKey="key"
                innerRadius={58}
                outerRadius={84}
                paddingAngle={2}
                strokeWidth={0}
              />
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-2xl font-bold tabular-nums text-ink-900">
              {total.toLocaleString('en-BD')}
            </span>
            <span className="text-xs text-ink-500">{centerLabel}</span>
          </div>
        </div>
      )}

      <ul className="mt-4 grid grid-cols-2 gap-2">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-2 rounded-xl border border-ink-100 px-3 py-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink-700">{item.label}</span>
            <span className="text-sm font-bold tabular-nums text-ink-900">{item.value}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
