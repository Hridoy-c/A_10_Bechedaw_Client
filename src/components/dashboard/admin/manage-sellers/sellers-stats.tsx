import { BadgeCheckIcon, CircleXIcon, ClockIcon, StoreIcon } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import type { Seller, SellerDisplayStatus } from './types'

export default function SellersStats({ sellers, loading }: { sellers: Seller[]; loading: boolean }) {
  const count = (status: SellerDisplayStatus) => sellers.filter((s) => s.status === status).length

  const cards = [
    { label: 'Total Sellers', value: sellers.length, icon: StoreIcon, tone: 'bg-[#167D76]/10 text-[#167D76]' },
    { label: 'Pending Applications', value: count('pending'), icon: ClockIcon, tone: 'bg-amber-50 text-amber-600' },
    { label: 'Approved Sellers', value: count('approved'), icon: BadgeCheckIcon, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Rejected Sellers', value: count('rejected'), icon: CircleXIcon, tone: 'bg-rose-50 text-rose-600' },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <div
          key={label}
          className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-lg', tone)}>
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm text-slate-500">{label}</p>
            {loading ? (
              <Skeleton className="mt-1.5 h-7 w-14" />
            ) : (
              <p className="text-2xl font-semibold tracking-tight text-[#0F1F2E]">{value.toLocaleString()}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
