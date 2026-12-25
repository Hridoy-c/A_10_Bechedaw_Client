'use client'

import { RotateCcwIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import type { UserFilters } from './types'

interface Props {
  filters: UserFilters
  onChange: (patch: Partial<UserFilters>) => void
  onReset: () => void
  canReset: boolean
}

function FilterSelect<K extends 'role' | 'accountStatus' | 'sellerStatus'>({
  id,
  label,
  field,
  options,
  filters,
  onChange,
}: {
  id: string
  label: string
  field: K
  options: UserFilters[K][]
  filters: UserFilters
  onChange: Props['onChange']
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-slate-500">
        {label}
      </Label>
      <Select
        value={filters[field]}
        onValueChange={(v) => v && onChange({ [field]: v } as Partial<UserFilters>)}
      >
        <SelectTrigger id={id} className="w-full bg-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default function UsersFilters({ filters, onChange, onReset, canReset }: Props) {
  return (
    <section
      aria-label="Filters"
      className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6 lg:items-end"
    >
      <FilterSelect
        id="filter-role"
        label="Role"
        field="role"
        options={['All', 'User', 'Seller', 'Admin']}
        filters={filters}
        onChange={onChange}
      />
      <FilterSelect
        id="filter-account"
        label="Account status"
        field="accountStatus"
        options={['All', 'Active', 'Banned']}
        filters={filters}
        onChange={onChange}
      />
      <FilterSelect
        id="filter-seller"
        label="Seller status"
        field="sellerStatus"
        options={['All', 'Pending', 'Approved', 'Rejected']}
        filters={filters}
        onChange={onChange}
      />

      <div className="space-y-1.5">
        <Label htmlFor="filter-from" className="text-xs font-medium text-slate-500">
          Joined from
        </Label>
        <Input
          id="filter-from"
          type="date"
          value={filters.joinedFrom}
          max={filters.joinedTo || undefined}
          onChange={(e) => onChange({ joinedFrom: e.target.value })}
          className="bg-white"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="filter-to" className="text-xs font-medium text-slate-500">
          Joined to
        </Label>
        <Input
          id="filter-to"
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

