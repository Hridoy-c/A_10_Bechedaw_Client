import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import type { AdminUser, SellerStatus, UserRole } from './types'

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))

export const formatCurrency = (n: number) => `৳ ${n.toLocaleString('en-BD')}`

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || '?'

const roleStyles: Record<UserRole, string> = {
  user: 'border-slate-200 bg-slate-50 text-slate-700',
  seller: 'border-[#167D76]/20 bg-[#167D76]/10 text-[#167D76]',
  admin: 'border-[#FFA51F]/40 bg-[#FFA51F]/15 text-[#8a5300]',
}

const roleLabel: Record<UserRole, string> = { user: 'User', seller: 'Seller', admin: 'Admin' }

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge variant="outline" className={cn('font-medium', roleStyles[role])}>
      {roleLabel[role]}
    </Badge>
  )
}

export function AccountStatusBadge({ banned }: { banned: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 font-medium',
        banned
          ? 'border-rose-200 bg-rose-50 text-rose-700'
          : 'border-emerald-200 bg-emerald-50 text-emerald-700',
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', banned ? 'bg-rose-500' : 'bg-emerald-500')} />
      {banned ? 'Banned' : 'Active'}
    </Badge>
  )
}

const sellerStyles: Record<SellerStatus, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rejected: 'border-rose-200 bg-rose-50 text-rose-700',
}

export function SellerStatusBadge({ status }: { status: SellerStatus | null }) {
  if (!status) return <span className="text-sm text-slate-400">—</span>
  return (
    <Badge variant="outline" className={cn('font-medium capitalize', sellerStyles[status])}>
      {status}
    </Badge>
  )
}

export function UserAvatar({ user, className }: { user: Pick<AdminUser, 'name' | 'image'>; className?: string }) {
  return (
    <Avatar className={cn('h-9 w-9', className)}>
      {user.image && <AvatarImage src={user.image} alt={user.name} />}
      <AvatarFallback className="bg-[#167D76]/10 font-semibold text-[#167D76]">{initials(user.name)}</AvatarFallback>
    </Avatar>
  )
}

