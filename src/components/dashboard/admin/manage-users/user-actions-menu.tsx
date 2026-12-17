'use client'

import { BanIcon, EllipsisIcon, EyeIcon, ShoppingBagIcon, StoreIcon, UserCheckIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { AdminUser, UserActionHandlers } from './types'

interface Props extends UserActionHandlers {
  user: AdminUser
}

export default function UserActionsMenu({ user, onViewDetails, onViewOrders, onPromote, onBan, onUnban }: Props) {
  const canPromote = user.role === 'user'
  const canBan = !user.banned && user.role !== 'admin' // admins can't be banned from this page
  const canUnban = user.banned

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Actions for ${user.name}`}>
          <EllipsisIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => onViewDetails(user)}>
          <EyeIcon className="h-4 w-4" />
          View Details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onViewOrders(user)}>
          <ShoppingBagIcon className="h-4 w-4" />
          View Orders
        </DropdownMenuItem>

        {(canPromote || canBan || canUnban) && <DropdownMenuSeparator />}

        {canPromote && (
          <DropdownMenuItem onClick={() => onPromote(user)}>
            <StoreIcon className="h-4 w-4" />
            Promote to Seller
          </DropdownMenuItem>
        )}
        {canBan && (
          <DropdownMenuItem variant="destructive" onClick={() => onBan(user)}>
            <BanIcon className="h-4 w-4" />
            Ban User
          </DropdownMenuItem>
        )}
        {canUnban && (
          <DropdownMenuItem onClick={() => onUnban(user)}>
            <UserCheckIcon className="h-4 w-4" />
            Unban User
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

