'use client'

import {
  BanIcon,
  CheckIcon,
  CirclePauseIcon,
  ClipboardCheckIcon,
  EllipsisIcon,
  EyeIcon,
  PackageIcon,
  TrendingUpIcon,
  UserCheckIcon,
  XIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import type { Seller, SellerActionHandlers } from './types'

interface Props extends SellerActionHandlers {
  seller: Seller
}

export default function SellerActionsMenu({
  seller,
  onViewDetails,
  onReview,
  onApprove,
  onReject,
  onViewListings,
  onViewSales,
  onSuspend,
  onBan,
  onReactivate,
}: Props) {
  const { status } = seller

  return (
    <DropdownMenu>
      {/* Same trigger pattern as user-actions-menu.tsx; switch to `render={...}` if you use Base UI */}
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Actions for ${seller.name}`}>
          <EllipsisIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => onViewDetails(seller)}>
          <EyeIcon className="h-4 w-4" />
          View Details
        </DropdownMenuItem>

        {status === 'pending' && (
          <>
            <DropdownMenuItem onClick={() => onReview(seller)}>
              <ClipboardCheckIcon className="h-4 w-4" />
              Review Application
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onApprove(seller)}>
              <CheckIcon className="h-4 w-4" />
              Approve
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => onReject(seller)}>
              <XIcon className="h-4 w-4" />
              Reject
            </DropdownMenuItem>
          </>
        )}

        {status === 'approved' && (
          <>
            <DropdownMenuItem onClick={() => onViewListings(seller)}>
              <PackageIcon className="h-4 w-4" />
              View Listings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewSales(seller)}>
              <TrendingUpIcon className="h-4 w-4" />
              View Sales
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onSuspend(seller)}>
              <CirclePauseIcon className="h-4 w-4" />
              Suspend Seller
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => onBan(seller)}>
              <BanIcon className="h-4 w-4" />
              Ban Seller
            </DropdownMenuItem>
          </>
        )}

        {(status === 'suspended' || status === 'banned') && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onReactivate(seller)}>
              <UserCheckIcon className="h-4 w-4" />
              {status === 'banned' ? 'Unban Seller' : 'Reactivate Seller'}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
