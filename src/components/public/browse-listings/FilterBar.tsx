'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'
import { CATEGORIES, CONDITIONS, SORT_OPTIONS } from './mockListings'
import type { Filters, SetFilter } from './types'

const control =
  'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F1F2E] placeholder:text-slate-400 transition focus:border-[#167D76] focus:outline-none focus:ring-2 focus:ring-[#167D76]/25'

type FieldProps = {
  label: string
  htmlFor: string
  className?: string
  children: ReactNode
}

type SelectProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: (string | { value: string; label: string })[]
  className?: string
}

type InputProps = {
  filters: Filters
  setFilter: SetFilter
  className?: string
}

function Field({ label, htmlFor, className = '', children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-slate-500">
        {label}
      </label>
      {children}
    </div>
  )
}

function SelectField({ id, label, value, onChange, options, className }: SelectProps) {
  return (
    <Field label={label} htmlFor={id} className={className}>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${control} cursor-pointer appearance-none pr-9`}
        >
          {options.map((o) => {
            const opt = typeof o === 'string' ? { value: o, label: o } : o
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
    </Field>
  )
}

function PriceFields({ idPrefix, filters, setFilter, className }: InputProps & { idPrefix: string }) {
  return (
    <Field label="Price (৳)" htmlFor={`${idPrefix}-min`} className={className}>
      <div className="flex items-center gap-2">
        <input
          id={`${idPrefix}-min`}
          type="number"
          min="0"
          inputMode="numeric"
          placeholder="Min"
          value={filters.minPrice}
          onChange={(e) => setFilter('minPrice', e.target.value)}
          className={control}
          aria-label="Minimum price"
        />
        <span className="text-slate-300">–</span>
        <input
          id={`${idPrefix}-max`}
          type="number"
          min="0"
          inputMode="numeric"
          placeholder="Max"
          value={filters.maxPrice}
          onChange={(e) => setFilter('maxPrice', e.target.value)}
          className={control}
          aria-label="Maximum price"
        />
      </div>
    </Field>
  )
}

function LocationField({ id, filters, setFilter, className }: InputProps & { id: string }) {
  return (
    <Field label="Location" htmlFor={id} className={className}>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type="text"
          placeholder="e.g. Dhaka"
          value={filters.location}
          onChange={(e) => setFilter('location', e.target.value)}
          className={`${control} pl-9`}
        />
      </div>
    </Field>
  )
}

function SearchField({ id, filters, setFilter, className = '' }: InputProps & { id: string }) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        id={id}
        type="search"
        placeholder="Search products..."
        value={filters.query}
        onChange={(e) => setFilter('query', e.target.value)}
        className={`${control} pl-9`}
      />
    </div>
  )
}

type FilterBarProps = {
  filters: Filters
  setFilter: SetFilter
  onClear: () => void
  activeCount: number
}

export default function FilterBar({ filters, setFilter, onClear, activeCount }: FilterBarProps) {
  const [open, setOpen] = useState(false)

  // Drawer: close on Escape, lock page scroll while open
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <div className="border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur lg:sticky lg:top-0 lg:z-30">
      <style>{`
        @keyframes bd-sheet-in { from { transform: translateY(24px); opacity: 0 } to { transform: none; opacity: 1 } }
        @keyframes bd-fade-in { from { opacity: 0 } to { opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .bd-sheet, .bd-fade { animation: none !important } }
      `}</style>

      {/* Desktop bar */}
      <div className="mx-auto hidden max-w-7xl space-y-3 px-8 py-4 lg:block">
        <div className="grid grid-cols-12 items-end gap-3">
          <div className="col-span-5">
            <span className="mb-1 block text-xs font-medium text-slate-500">Search</span>
            <SearchField id="search-desktop" filters={filters} setFilter={setFilter} />
          </div>
          <SelectField
            id="category-desktop"
            label="Category"
            value={filters.category}
            onChange={(v) => setFilter('category', v)}
            options={['All Categories', ...CATEGORIES]}
            className="col-span-2"
          />
          <SelectField
            id="condition-desktop"
            label="Condition"
            value={filters.condition}
            onChange={(v) => setFilter('condition', v)}
            options={['All', ...CONDITIONS]}
            className="col-span-2"
          />
          <SelectField
            id="sort-desktop"
            label="Sort by"
            value={filters.sort}
            onChange={(v) => setFilter('sort', v)}
            options={SORT_OPTIONS}
            className="col-span-3"
          />
        </div>
        <div className="flex items-end gap-3">
          <PriceFields idPrefix="price-desktop" filters={filters} setFilter={setFilter} className="w-72" />
          <LocationField id="location-desktop" filters={filters} setFilter={setFilter} className="w-64" />
          <button
            type="button"
            onClick={onClear}
            disabled={activeCount === 0}
            className="ml-auto flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-[#0F1F2E] transition hover:border-[#167D76] hover:text-[#167D76] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-[#0F1F2E]"
          >
            <X className="h-4 w-4" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Mobile / tablet bar */}
      <div className="flex items-center gap-2 px-4 py-3 sm:px-6 lg:hidden">
        <SearchField id="search-mobile" filters={filters} setFilter={setFilter} className="flex-1" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative flex h-10 items-center gap-2 rounded-lg bg-[#0F1F2E] px-4 text-sm font-semibold text-white transition hover:bg-[#1b3247]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFA51F] px-1 text-xs font-bold text-[#0F1F2E]">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setOpen(false)}
            className="bd-fade absolute inset-0 bg-[#0F1F2E]/50"
            style={{ animation: 'bd-fade-in .2s ease-out' }}
          />
          <div
            className="bd-sheet absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-2xl bg-white shadow-2xl"
            style={{ animation: 'bd-sheet-in .25s ease-out' }}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-['Poppins'] text-base font-semibold">Filters</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-5 py-5">
              <SelectField
                id="category-mobile"
                label="Category"
                value={filters.category}
                onChange={(v) => setFilter('category', v)}
                options={['All Categories', ...CATEGORIES]}
              />
              <SelectField
                id="condition-mobile"
                label="Condition"
                value={filters.condition}
                onChange={(v) => setFilter('condition', v)}
                options={['All', ...CONDITIONS]}
              />
              <PriceFields idPrefix="price-mobile" filters={filters} setFilter={setFilter} />
              <LocationField id="location-mobile" filters={filters} setFilter={setFilter} />
              <SelectField
                id="sort-mobile"
                label="Sort by"
                value={filters.sort}
                onChange={(v) => setFilter('sort', v)}
                options={SORT_OPTIONS}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 px-5 py-4">
              <button
                type="button"
                onClick={onClear}
                className="h-11 rounded-lg border border-slate-200 text-sm font-semibold transition hover:border-[#167D76] hover:text-[#167D76]"
              >
                Clear Filters
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-11 rounded-lg bg-[#167D76] text-sm font-semibold text-white transition hover:bg-[#0F635D]"
              >
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}