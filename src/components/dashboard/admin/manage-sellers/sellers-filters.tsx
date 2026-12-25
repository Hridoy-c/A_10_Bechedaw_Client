'use client'

import { RotateCcwIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { STATUS_OPTIONS, type SellerFilters } from './types'

interface Props {
  filters: SellerFilters
  onChange: (patch: Partial<SellerFilters>) => void
  onReset: () => void
  canReset: boolean
}

export default function SellersFilters({ filters, onChange, onReset, canReset }: Props) {
  return (
    <section
      aria-label="Filters"
      className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
    >
      <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
        <Label htmlFor="filter-seller-status" className="text-xs font-medium text-slate-500">
          Seller status
        </Label>
        <Select
          value={filters.status}
          onValueChange={(v) => v && onChange({ status: v as SellerFilters['status'] })}
        >
          <SelectTrigger id="filter-seller-status" className="w-full bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="filter-seller-from" className="text-xs font-medium text-slate-500">
          Registered from
        </Label>
        <Input
          id="filter-seller-from"
          type="date"
          value={filters.joinedFrom}
          max={filters.joinedTo || undefined}
          onChange={(e) => onChange({ joinedFrom: e.target.value })}
          className="bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="filter-seller-to" className="text-xs font-medium text-slate-500">
          Registered to
        </Label>
        <Input
          id="filter-seller-to"
          type="date"
          value={filters.joinedTo}
          min={filters.joinedFrom || undefined}
          onChange={(e) => onChange({ joinedTo: e.target.value })}
          className="bg-white"
        />
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onReset}
        disabled={!canReset}
        className="col-span-2 lg:col-span-1"
      >
        <RotateCcwIcon className="h-4 w-4" />
        Reset Filters
      </Button>
    </section>
  )
}
