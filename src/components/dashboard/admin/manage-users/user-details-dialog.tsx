'use client'

import type { ReactNode } from 'react'
import { PackageOpenIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import type { AdminUser } from './types'
import {
  AccountStatusBadge,
  formatCurrency,
  formatDate,
  RoleBadge,
  SellerStatusBadge,
  UserAvatar,
} from './user-ui'

interface Props {
  user: AdminUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onViewOrders: (user: AdminUser) => void
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm text-[#0F1F2E]">{children}</dd>
    </div>
  )
}

export default function UserDetailsDialog({ user, open, onOpenChange, onViewOrders }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {user && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-4">
                <UserAvatar user={user} className="h-16 w-16 text-lg" />
                <div className="min-w-0 text-left">
                  <DialogTitle className="truncate text-xl">{user.name}</DialogTitle>
                  <DialogDescription className="truncate">{user.email}</DialogDescription>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <RoleBadge role={user.role} />
                    <AccountStatusBadge banned={user.banned} />
                  </div>
                </div>
              </div>
            </DialogHeader>

            <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
              <Detail label="Full name">{user.name}</Detail>
              <Detail label="Email">{user.email}</Detail>
              <Detail label="Phone number">{user.phone ?? '—'}</Detail>
              <Detail label="Address">{user.address ?? '—'}</Detail>
              <Detail label="Current role">
                <RoleBadge role={user.role} />
              </Detail>
              <Detail label="Seller status">
                <SellerStatusBadge status={user.sellerStatus} />
              </Detail>
              <Detail label="Account status">
                <AccountStatusBadge banned={user.banned} />
              </Detail>
              <Detail label="Registration date">{formatDate(user.createdAt)}</Detail>
            </dl>

            <section aria-label="Order history">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F1F2E]">Order history ({user.orders.length})</h3>
                <Button type="button" variant="outline" size="sm" onClick={() => onViewOrders(user)}>
                  View Orders
                </Button>
              </div>

              {user.orders.length === 0 ? (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 py-8 text-center">
                  <PackageOpenIcon className="h-7 w-7 text-slate-400" aria-hidden />
                  <p className="mt-2 text-sm font-medium text-[#0F1F2E]">No orders yet</p>
                  <p className="text-sm text-slate-500">Orders placed by this user will show up here.</p>
                </div>
              ) : (
                <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                  {user.orders.map((order) => (
                    <li key={order.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0F1F2E]">{order.title}</p>
                        <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge variant="secondary" className="capitalize">
                          {order.status}
                        </Badge>
                        <span className="text-sm font-semibold text-[#0F1F2E]">{formatCurrency(order.total)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

