'use client'

import { SearchXIcon, StoreIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { formatDate, UserAvatar } from '../manage-users/user-ui'
import SellerActionsMenu from './seller-actions-menu'
import { SellerStatusBadge } from './seller-ui'
import type { Seller, SellerActionHandlers } from './types'

// Columns drop out as the screen narrows; the mobile card list covers < md.
const colEmail = 'hidden lg:table-cell'
const colJoined = 'hidden lg:table-cell'
const colPhone = 'hidden xl:table-cell'

interface Props {
  sellers: Seller[]
  loading: boolean
  actions: SellerActionHandlers
}

export function SellersEmptyState({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  const Icon = filtered ? SearchXIcon : StoreIcon
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#167D76]/10 text-[#167D76]">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-semibold text-[#0F1F2E]">
        {filtered ? 'No sellers match your filters' : 'No sellers yet'}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {filtered
          ? 'Try a different search or reset the filters to see every seller.'
          : 'Seller applications will appear here as people apply to sell on Bechedaw.'}
      </p>
      {filtered && (
        <Button type="button" variant="outline" onClick={onReset} className="mt-5">
          Reset Filters
        </Button>
      )}
    </div>
  )
}

export default function SellersTable({ sellers, loading, actions }: Props) {
  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="pl-4">Seller</TableHead>
              <TableHead className={colEmail}>Email</TableHead>
              <TableHead>Business</TableHead>
              <TableHead className={colPhone}>Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className={colJoined}>Joined Date</TableHead>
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
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <Skeleton className="h-4 w-28" />
                      </div>
                    </TableCell>
                    <TableCell className={colEmail}>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                    <TableCell className={colPhone}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-20 rounded-full" />
                    </TableCell>
                    <TableCell className={colJoined}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="pr-4">
                      <Skeleton className="ml-auto h-8 w-8" />
                    </TableCell>
                  </TableRow>
                ))
              : sellers.map((seller) => (
                  <TableRow key={seller.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={seller} />
                        <span className="font-medium text-[#0F1F2E]">{seller.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className={`max-w-[220px] truncate text-slate-600 ${colEmail}`}>{seller.email}</TableCell>
                    <TableCell className="max-w-[180px] truncate text-slate-600">{seller.businessName ?? '—'}</TableCell>
                    <TableCell className={`text-slate-600 ${colPhone}`}>{seller.phone ?? '—'}</TableCell>
                    <TableCell>
                      <SellerStatusBadge status={seller.status} />
                    </TableCell>
                    <TableCell className={`text-slate-600 ${colJoined}`}>{formatDate(seller.createdAt)}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <SellerActionsMenu seller={seller} {...actions} />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {loading
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </li>
            ))
          : sellers.map((seller) => (
              <li key={seller.id} className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  <UserAvatar user={seller} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#0F1F2E]">{seller.name}</p>
                    <p className="truncate text-sm text-slate-500">{seller.email}</p>
                  </div>
                  <SellerActionsMenu seller={seller} {...actions} />
                </div>

                <div className="pl-12">
                  <SellerStatusBadge status={seller.status} />
                </div>

                <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3 sm:pl-12">
                  <div className="min-w-0">
                    <dt className="text-slate-500">Business</dt>
                    <dd className="mt-0.5 truncate text-[#0F1F2E]">{seller.businessName ?? '—'}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="mt-0.5 truncate text-[#0F1F2E]">{seller.phone ?? '—'}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-500">Joined</dt>
                    <dd className="mt-0.5 text-[#0F1F2E]">{formatDate(seller.createdAt)}</dd>
                  </div>
                </dl>
              </li>
            ))}
      </ul>
    </>
  )
}
