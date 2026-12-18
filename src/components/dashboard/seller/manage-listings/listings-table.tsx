'use client'

import { PackageIcon, SearchXIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import ListingActionsMenu from './listing-actions-menu'
import { ConditionBadge, formatCurrency, formatDate, ListingThumb, StatusBadge } from './listing-ui'
import type { Listing, ListingActionHandlers } from './types'

const colCondition = 'hidden lg:table-cell'
const colViews = 'hidden xl:table-cell'
const colCreated = 'hidden lg:table-cell'

interface Props {
  listings: Listing[]
  loading: boolean
  actions: ListingActionHandlers
}

export function ListingsEmptyState({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  const Icon = filtered ? SearchXIcon : PackageIcon

  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink-900">
        {filtered ? 'No listings match your filters' : 'No listings yet'}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-ink-500">
        {filtered
          ? 'Try a different search or status filter to see more listings.'
          : 'Create your first listing to start selling on Bechedaw.'}
      </p>
      {filtered && (
        <Button type="button" variant="outline" onClick={onReset} className="mt-5">
          Reset Filters
        </Button>
      )}
    </div>
  )
}

export default function ListingsTable({ listings, loading, actions }: Props) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-ink-50/70 hover:bg-ink-50/70">
              <TableHead className="pl-4">Listing</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className={colCondition}>Condition</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className={colViews}>Views</TableHead>
              <TableHead className={colCreated}>Created</TableHead>
              <TableHead className="w-12 pr-4 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading
              ? Array.from({ length: 8 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-11 w-11 rounded-lg" />
                        <Skeleton className="h-4 w-40" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell className={colCondition}><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className={colViews}><Skeleton className="h-4 w-10" /></TableCell>
                    <TableCell className={colCreated}><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="pr-4"><Skeleton className="ml-auto h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              : listings.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <ListingThumb listing={listing} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink-900">{listing.title}</p>
                          <p className="truncate text-xs text-ink-500">{listing.location}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-ink-900">{formatCurrency(listing.price)}</TableCell>
                    <TableCell className={colCondition}><ConditionBadge condition={listing.condition} /></TableCell>
                    <TableCell><StatusBadge status={listing.status} /></TableCell>
                    <TableCell className={colViews}>{listing.views}</TableCell>
                    <TableCell className={colCreated}>{formatDate(listing.createdAt)}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <ListingActionsMenu listing={listing} {...actions} />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-ink-100 md:hidden">
        {loading
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </li>
            ))
          : listings.map((listing) => (
              <li key={listing.id} className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  <ListingThumb listing={listing} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink-900">{listing.title}</p>
                    <p className="text-sm font-semibold text-primary-700">{formatCurrency(listing.price)}</p>
                  </div>
                  <ListingActionsMenu listing={listing} {...actions} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={listing.status} />
                  <ConditionBadge condition={listing.condition} />
                </div>
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-ink-500">Views</dt>
                    <dd className="mt-0.5 text-ink-900">{listing.views}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">Created</dt>
                    <dd className="mt-0.5 text-ink-900">{formatDate(listing.createdAt)}</dd>
                  </div>
                </dl>
              </li>
            ))}
      </ul>
    </>
  )
}
