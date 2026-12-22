'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ChevronDown, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'

import type { Filters, SetFilter } from './types'
import { SORT_OPTIONS } from './listing-options'
import { CONDITION_OPTIONS } from './filter-options'

const control =
  'h-10 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-900 shadow-sm placeholder:text-ink-400 transition focus:border-primary-600 focus:outline-none focus:ring-3 focus:ring-primary-200/60'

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
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-ink-500">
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
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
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
        <span className="text-ink-300">–</span>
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
        <MapPin
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden
        />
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
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
        aria-hidden
      />
      <input
        id={id}
        type="search"
        placeholder="Search listings by title or keyword..."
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
  categories: { slug: string; name: string }[]
}

export default function FilterBar({ filters, setFilter, onClear, activeCount, categories }: FilterBarProps) {
  const [open, setOpen] = useState(false)
  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...categories.map((c) => ({ value: c.slug, label: c.name })),
  ]
  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const showResults = () => {
    setOpen(false)
    toast.success('Filters applied', {
      description: 'Your listing results are up to date.',
    })
  }

  return (
    <div className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 shadow-sm backdrop-blur-xl lg:sticky">
      {/* Desktop bar */}
      <div className="container-x hidden py-4 lg:block">
        <div className="grid grid-cols-12 items-end gap-3">
          <div className="col-span-4">
            <span className="mb-1.5 block text-xs font-semibold text-ink-500">Search</span>
            <SearchField id="search-desktop" filters={filters} setFilter={setFilter} />
          </div>
          <SelectField
            id="category-desktop"
            label="Category"
            value={filters.category}
            onChange={(v) => setFilter('category', v)}
            options={categoryOptions}
            className="col-span-2"
          />
          <SelectField
            id="condition-desktop"
            label="Condition"
            value={filters.condition}
            onChange={(v) => setFilter('condition', v)}
            options={CONDITION_OPTIONS}
            className="col-span-2"
          />
          <SelectField
            id="sort-desktop"
            label="Sort by"
            value={filters.sort}
            onChange={(v) => setFilter('sort', v)}
            options={SORT_OPTIONS}
            className="col-span-4"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <PriceFields idPrefix="price-desktop" filters={filters} setFilter={setFilter} className="w-72" />
          <LocationField id="location-desktop" filters={filters} setFilter={setFilter} className="w-72" />
          <button
            type="button"
            onClick={onClear}
            disabled={activeCount === 0}
            className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-700 shadow-sm transition hover:border-primary-600 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink-200 disabled:hover:text-ink-700"
          >
            <X className="h-4 w-4" aria-hidden />
            Clear filters
          </button>
        </div>
      </div>

      {/* Mobile / tablet bar */}
      <div className="flex items-center gap-2 px-4 py-3 sm:px-6 lg:hidden">
        <SearchField id="search-mobile" filters={filters} setFilter={setFilter} className="flex-1" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-ink-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          Filters
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-400 px-1 text-xs font-bold text-ink-900">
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
            className="absolute inset-0 bg-ink-900/55 backdrop-blur-sm"
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-3xl border border-ink-100 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <div>
                <h2 className="font-heading text-base font-semibold text-ink-900">Refine results</h2>
                <p className="text-xs text-ink-500">Narrow listings to match your needs.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-500 transition hover:bg-ink-50 hover:text-ink-800"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-5 py-5">
              <SelectField
                id="category-mobile"
                label="Category"
                value={filters.category}
                onChange={(v) => setFilter('category', v)}
                options={categoryOptions}
              />
              <SelectField
                id="condition-mobile"
                label="Condition"
                value={filters.condition}
                onChange={(v) => setFilter('condition', v)}
                options={CONDITION_OPTIONS}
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

            <div className="grid grid-cols-2 gap-3 border-t border-ink-100 px-5 py-4">
              <button
                type="button"
                onClick={onClear}
                className="h-11 rounded-xl border border-ink-200 text-sm font-semibold text-ink-700 transition hover:border-primary-600 hover:text-primary-700"
              >
                Clear filters
              </button>
              <button
                type="button"
                onClick={showResults}
                className="h-11 rounded-xl bg-primary-700 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800"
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
