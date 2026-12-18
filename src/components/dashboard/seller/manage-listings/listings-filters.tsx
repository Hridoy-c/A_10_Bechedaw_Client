'use client'

import { RotateCcwIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

import { SORT_OPTIONS, STATUS_OPTIONS, type ListingFilters } from './types'

interface Props {
  filters: ListingFilters
  sort: string
  onFilterChange: (patch: Partial<ListingFilters>) => void
  onSortChange: (sort: string) => void
  onReset: () => void
  canReset: boolean
}

export default function ListingsFilters({
  filters,
  sort,
  onFilterChange,
  onSortChange,
  onReset,
  canReset,
}: Props) {
  return (
    <section
      aria-label="Listing filters"
      className="grid gap-4 rounded-xl border border-ink-100 bg-white p-4 shadow-sm sm:grid-cols-3 lg:items-end"
    >
      <div className="space-y-1.5">
        <Label htmlFor="listing-status" className="text-xs font-medium text-ink-500">
          Status
        </Label>
        <NativeSelect
          id="listing-status"
          value={filters.status}
          onChange={(e) => onFilterChange({ status: e.target.value as ListingFilters['status'] })}
          className="w-full"
        >
          {STATUS_OPTIONS.map((status) => (
            <NativeSelectOption key={status} value={status}>
              {status}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="listing-sort" className="text-xs font-medium text-ink-500">
          Sort by
        </Label>
        <NativeSelect
          id="listing-sort"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full"
        >
          {SORT_OPTIONS.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <Button type="button" variant="outline" onClick={onReset} disabled={!canReset}>
        <RotateCcwIcon className="h-4 w-4" />
        Reset Filters
      </Button>
    </section>
  )
}
