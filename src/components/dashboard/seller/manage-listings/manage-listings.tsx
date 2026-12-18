'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { CircleAlertIcon, PlusIcon, SearchIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import UsersPagination from '@/components/dashboard/admin/manage-users/users-pagination'
import { deleteListing as deleteListingAction } from '@/lib/actions/listings'

import DeleteListingDialog from './delete-listing-dialog'
import ListingDetailsDialog from './listing-details-dialog'
import ListingsFilters from './listings-filters'
import ListingsTable, { ListingsEmptyState } from './listings-table'
import {
  DEFAULT_FILTERS,
  type Listing,
  type ListingActionHandlers,
  type ListingFilters,
} from './types'
import { useListings } from './use-listings'

const PAGE_SIZE = 10
const DEFAULT_SORT = 'newest'

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.'

export default function ManageListings() {
  const router = useRouter()

  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS)
  const [sort, setSort] = useState<string>(DEFAULT_SORT)
  const [page, setPage] = useState(1)

  const status = useMemo(
    () => (filters.status === 'All' ? 'all' : filters.status.toLowerCase()),
    [filters.status],
  )

  const {
    listings,
    total,
    totalPages,
    loading,
    error,
    reload,
  } = useListings({
    search,
    status,
    sort,
    page,
    limit: PAGE_SIZE,
  })

  const [details, setDetails] = useState<Listing | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Listing | null>(null)
  const [deleting, setDeleting] = useState(false)

  const currentPage = Math.min(page, totalPages)

  const hasActiveFilters =
    search.trim() !== '' ||
    filters.status !== DEFAULT_FILTERS.status ||
    sort !== DEFAULT_SORT

  const resetView = () => setPage(1)

  const changeSearch = (value: string) => {
    setSearch(value)
    resetView()
  }

  const changeFilters = (patch: Partial<ListingFilters>) => {
    setFilters((current) => ({ ...current, ...patch }))
    resetView()
  }

  const changeSort = (value: string) => {
    setSort(value)
    resetView()
  }

  const resetFilters = () => {
    setSearch('')
    setFilters(DEFAULT_FILTERS)
    setSort(DEFAULT_SORT)
    resetView()

    toast.success('Filters cleared', {
      description: 'Showing all of your listings.',
    })
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return

    setDeleting(true)

    try {
      await deleteListingAction(pendingDelete.id)

      toast.success('Listing deleted', {
        description: pendingDelete.title,
      })

      setPendingDelete(null)

      if (details?.id === pendingDelete.id) {
        setDetails(null)
      }

      if (currentPage > 1 && listings.length === 1) {
        setPage(currentPage - 1)
      }

      reload()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setDeleting(false)
    }
  }

  const actions: ListingActionHandlers = {
    onView: setDetails,

    onEdit: (listing) => {
      router.push(
        `/dashboard/seller/listings/${listing.id}/edit`,
      )
    },

    onDelete: setPendingDelete,
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
              My Listings
            </h2>

            <Badge variant="secondary" className="font-medium">
              {loading
                ? 'Loading...'
                : `${total.toLocaleString()} total listings`}
            </Badge>
          </div>

          <p className="mt-1 text-sm text-ink-500">
            Create, review, and manage the items you sell.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row md:items-center">
          <div className="relative w-full sm:w-72">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />

            <Input
              type="search"
              value={search}
              onChange={(e) => changeSearch(e.target.value)}
              placeholder="Search your listings"
              aria-label="Search your listings"
              className="bg-white pl-9"
            />
          </div>

          <Button
            render={
              <Link href="/dashboard/seller/listings/create" />
            }
            className="bg-primary-700 text-white hover:bg-primary-900"
          >
            <PlusIcon className="h-4 w-4" />
            Create Listing
          </Button>
        </div>
      </header>

      <ListingsFilters
        filters={filters}
        sort={sort}
        onFilterChange={changeFilters}
        onSortChange={changeSort}
        onReset={resetFilters}
        canReset={hasActiveFilters}
      />

      <section className="overflow-hidden rounded-xl border border-ink-100 bg-white shadow-sm">
        {error ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <CircleAlertIcon className="h-7 w-7" aria-hidden />
            </span>

            <h3 className="mt-4 text-base font-semibold text-ink-900">
              Couldn&apos;t load your listings
            </h3>

            <p className="mt-1 max-w-sm text-sm text-ink-500">
              {error}
            </p>

            <Button
              type="button"
              onClick={reload}
              className="mt-5 bg-primary-700 text-white hover:bg-primary-900"
            >
              Try again
            </Button>
          </div>
        ) : !loading && listings.length === 0 ? (
          <ListingsEmptyState
            filtered={hasActiveFilters}
            onReset={resetFilters}
          />
        ) : (
          <>
            <ListingsTable
              listings={listings}
              loading={loading}
              actions={actions}
            />

            {!loading && (
              <UsersPagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={total}
                onChange={setPage}
                label="listings"
              />
            )}
          </>
        )}
      </section>

      <ListingDetailsDialog
        open={Boolean(details)}
        onOpenChange={(open) => !open && setDetails(null)}
        listing={details}
      />

      <DeleteListingDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) =>
          !open && !deleting && setPendingDelete(null)
        }
        listing={pendingDelete}
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}