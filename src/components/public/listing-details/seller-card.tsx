
'use client'

import { toast } from 'sonner'
import { BadgeCheck, CalendarDays, UserRound } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

import { formatMonthYear, initials } from './format'
import StarRating from './star-rating'
import type { ListingSeller } from './types'

export default function SellerCard({ seller }: { seller: ListingSeller }) {
  return (
    <section
      className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="seller-heading"
    >
      <h2
        id="seller-heading"
        className="text-sm font-semibold uppercase tracking-wide text-ink-500"
      >
        Seller
      </h2>

      <div className="mt-4 flex items-center gap-4">
        <Avatar className="h-14 w-14 border border-ink-100">
          {seller.image && (
            <AvatarImage src={seller.image} alt={seller.name} />
          )}

          <AvatarFallback className="bg-primary-50 font-semibold text-primary-900">
            {initials(seller.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-semibold text-ink-900">
            <span className="truncate">{seller.name}</span>

            {seller.verified && (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700"
                title="Identity and documents verified"
              >
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                Verified
              </span>
            )}
          </p>

          {seller.rating != null ? (
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-600">
              <StarRating value={seller.rating} />
              <span>
                {seller.rating.toFixed(1)} ({seller.reviewCount ?? 0})
              </span>
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-500">
              No ratings yet
            </p>
          )}
        </div>
      </div>

      {seller.memberSince && (
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-600">
          <CalendarDays className="h-4 w-4 text-primary-600" aria-hidden />
          Member since {formatMonthYear(seller.memberSince)}
        </p>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={() =>
          toast.info('Seller profiles are coming soon.', {
            description: seller.name,
          })
        }
        className="mt-5 h-11 w-full rounded-xl"
      >
        <UserRound className="h-4 w-4" aria-hidden />
        View seller profile
      </Button>
    </section>
  )
}
