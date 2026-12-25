'use client'

import { RotateCcwIcon, SearchIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

export type Filters = {
  search: string
  status: string
  method: string
  from: string
  to: string
  sort: 'newest' | 'oldest'
}

export const DEFAULT_FILTERS: Filters = { search: '', status: '', method: '', from: '', to: '', sort: 'newest' }

type Props = {
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
  canReset: boolean
}

export default function TransactionsFilters({ filters, onChange, onReset, canReset }: Props) {
  return (
    <section aria-label="Filters" className="space-y-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
        <Input
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by transaction ID, order ID, buyer, or seller"
          aria-label="Search transactions"
          className="h-10 rounded-xl border-ink-200 bg-ink-50/70 pl-9 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="tx-status" className="text-xs font-medium text-ink-500">Payment status</Label>
          <NativeSelect id="tx-status" value={filters.status} onChange={(e) => onChange({ status: e.target.value })} className="w-full">
            <NativeSelectOption value="">All statuses</NativeSelectOption>
            <NativeSelectOption value="paid">Paid</NativeSelectOption>
            <NativeSelectOption value="pending">Pending</NativeSelectOption>
            <NativeSelectOption value="failed">Failed</NativeSelectOption>
            <NativeSelectOption value="refunded">Refunded</NativeSelectOption>
          </NativeSelect>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-method" className="text-xs font-medium text-ink-500">Payment method</Label>
          <NativeSelect id="tx-method" value={filters.method} onChange={(e) => onChange({ method: e.target.value })} className="w-full">
            <NativeSelectOption value="">All methods</NativeSelectOption>
            <NativeSelectOption value="stripe">Stripe</NativeSelectOption>
          </NativeSelect>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-from" className="text-xs font-medium text-ink-500">From</Label>
          <Input id="tx-from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => onChange({ from: e.target.value })} className="bg-white" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-to" className="text-xs font-medium text-ink-500">To</Label>
          <Input id="tx-to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => onChange({ to: e.target.value })} className="bg-white" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-sort" className="text-xs font-medium text-ink-500">Sort by</Label>
          <NativeSelect id="tx-sort" value={filters.sort} onChange={(e) => onChange({ sort: e.target.value as Filters['sort'] })} className="w-full">
            <NativeSelectOption value="newest">Newest first</NativeSelectOption>
            <NativeSelectOption value="oldest">Oldest first</NativeSelectOption>
          </NativeSelect>
        </div>

        <Button type="button" variant="outline" onClick={onReset} disabled={!canReset} className="col-span-2 lg:col-span-1">
          <RotateCcwIcon className="h-4 w-4" />
          Reset
        </Button>
      </div>
    </section>
  )
}