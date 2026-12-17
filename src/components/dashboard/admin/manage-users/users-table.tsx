'use client'

import { SearchXIcon, UsersIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

import type { AdminUser, UserActionHandlers } from './types'
import UserActionsMenu from './user-actions-menu'
import { AccountStatusBadge, formatDate, RoleBadge, SellerStatusBadge, UserAvatar } from './user-ui'

// Columns drop out as the screen narrows; the mobile card list covers < md.
const colSeller = 'hidden lg:table-cell'
const colJoined = 'hidden lg:table-cell'
const colPhone = 'hidden xl:table-cell'

interface Props {
  users: AdminUser[]
  loading: boolean
  selected: Set<string>
  onToggle: (id: string) => void
  onToggleAll: (checked: boolean) => void
  actions: UserActionHandlers
}

export function UsersEmptyState({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  const Icon = filtered ? SearchXIcon : UsersIcon
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#167D76]/10 text-[#167D76]">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-semibold text-[#0F1F2E]">
        {filtered ? 'No users match your filters' : 'No users yet'}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {filtered
          ? 'Try a different search or reset the filters to see everyone.'
          : 'Registered accounts will appear here as people join Bechedaw.'}
      </p>
      {filtered && (
        <Button type="button" variant="outline" onClick={onReset} className="mt-5">
          Reset Filters
        </Button>
      )}
    </div>
  )
}

export default function UsersTable({ users, loading, selected, onToggle, onToggleAll, actions }: Props) {
  const allSelected = users.length > 0 && users.every((u) => selected.has(u.id))

  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="w-10 pl-4">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(checked) => onToggleAll(Boolean(checked))}
                  disabled={loading || users.length === 0}
                  aria-label="Select all users on this page"
                />
              </TableHead>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className={colPhone}>Phone</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className={colSeller}>Seller Status</TableHead>
              <TableHead>Account Status</TableHead>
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
                      <Skeleton className="h-4 w-4" />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <Skeleton className="h-4 w-28" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell className={colPhone}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className={colSeller}>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className={colJoined}>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="pr-4">
                      <Skeleton className="ml-auto h-8 w-8" />
                    </TableCell>
                  </TableRow>
                ))
              : users.map((user) => (
                  <TableRow
                    key={user.id}
                    data-state={selected.has(user.id) ? 'selected' : undefined}
                    className={cn(selected.has(user.id) && 'bg-[#167D76]/5')}
                  >
                    <TableCell className="pl-4">
                      <Checkbox
                        checked={selected.has(user.id)}
                        onCheckedChange={() => onToggle(user.id)}
                        aria-label={`Select ${user.name}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <span className="font-medium text-[#0F1F2E]">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[220px] truncate text-slate-600">{user.email}</TableCell>
                    <TableCell className={cn('text-slate-600', colPhone)}>{user.phone ?? '—'}</TableCell>
                    <TableCell>
                      <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell className={colSeller}>
                      <SellerStatusBadge status={user.sellerStatus} />
                    </TableCell>
                    <TableCell>
                      <AccountStatusBadge banned={user.banned} />
                    </TableCell>
                    <TableCell className={cn('text-slate-600', colJoined)}>{formatDate(user.createdAt)}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <UserActionsMenu user={user} {...actions} />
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
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              </li>
            ))
          : users.map((user) => (
              <li key={user.id} className={cn('space-y-3 p-4', selected.has(user.id) && 'bg-[#167D76]/5')}>
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={selected.has(user.id)}
                    onCheckedChange={() => onToggle(user.id)}
                    aria-label={`Select ${user.name}`}
                    className="mt-2.5"
                  />
                  <UserAvatar user={user} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#0F1F2E]">{user.name}</p>
                    <p className="truncate text-sm text-slate-500">{user.email}</p>
                  </div>
                  <UserActionsMenu user={user} {...actions} />
                </div>

                <div className="flex flex-wrap items-center gap-2 pl-[3.75rem]">
                  <RoleBadge role={user.role} />
                  <AccountStatusBadge banned={user.banned} />
                  {user.sellerStatus && <SellerStatusBadge status={user.sellerStatus} />}
                </div>

                <dl className="grid grid-cols-2 gap-2 pl-[3.75rem] text-xs">
                  <div>
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="mt-0.5 text-[#0F1F2E]">{user.phone ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Joined</dt>
                    <dd className="mt-0.5 text-[#0F1F2E]">{formatDate(user.createdAt)}</dd>
                  </div>
                </dl>
              </li>
            ))}
      </ul>
    </>
  )
}

