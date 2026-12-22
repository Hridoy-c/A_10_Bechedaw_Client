'use client'

import Link from 'next/link'
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  DollarSign,
  Eye,
  ListChecks,
  Package,
  PackageCheck,
  Pencil,
  PlusCircle,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Star,
  UserCog,
  XCircle,
  Truck,
} from 'lucide-react'

import { RatingDistribution } from '@/components/dashboard/reviews/distribution'
import { ReviewCard } from '@/components/dashboard/reviews/review-card'
import { Stars } from '@/components/dashboard/reviews/stars'
import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { getSellerOverview } from '@/lib/api/overview'
import { cn } from '@/lib/utils'

import { RevenuePanel } from './overview-charts'
import {
  EmptyBlock,
  ErrorState,
  OrderStatusOverview,
  OverviewHeader,
  OverviewSkeleton,
  Panel,
  PanelLink,
  QuickActions,
  RecentOrdersTable,
  StatCard,
  StatusPill,
  Thumb,
} from './overview-ui'
import { useOverview } from './use-overview'

const QUICK_ACTIONS = [
  { label: 'Create New Listing', href: '/dashboard/seller/listings/create', icon: PlusCircle },
  { label: 'My Listings', href: '/dashboard/seller/listings', icon: ListChecks },
  { label: 'Manage Orders', href: '/dashboard/seller/sales', icon: Receipt },
  { label: 'Customer Reviews', href: '/dashboard/seller/reviews', icon: Star },
  { label: 'Profile Settings', href: '/dashboard/seller/profile', icon: UserCog },
]

function VerificationBadge({
  status,
  suspended,
}: {
  status: string
  suspended: boolean
}) {
  const meta = suspended
    ? { label: 'Suspended', cls: 'bg-orange-400/20 text-orange-100 ring-orange-300/40' }
    : status === 'approved'
      ? { label: 'Verified seller', cls: 'bg-emerald-400/20 text-emerald-100 ring-emerald-300/40' }
      : status === 'pending'
        ? { label: 'Verification pending', cls: 'bg-amber-400/20 text-amber-100 ring-amber-300/40' }
        : { label: 'Not verified', cls: 'bg-rose-400/20 text-rose-100 ring-rose-300/40' }

  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1', meta.cls)}>
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
      {meta.label}
    </span>
  )
}

export default function SellerOverview({ name, dateLabel }: { name: string; dateLabel: string }) {
  const { data, loading, error, reload } = useOverview(getSellerOverview)

  const header = (
    <OverviewHeader
      eyebrow="Seller dashboard"
      title={`Welcome, ${data?.profile.businessName || name}`}
      subtitle="Track your listings, sales and customer feedback in one place."
      dateLabel={dateLabel}
      badge={data && <VerificationBadge status={data.profile.sellerStatus} suspended={data.profile.suspended} />}
      bellHref="/dashboard/seller/sales"
      bellCount={data?.sales.pendingShipments ?? 0}
    />
  )

  if (loading && !data) {
    return (
      <div className="space-y-6">
        {header}
        <OverviewSkeleton cards={8} />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState message={error ?? 'No data returned.'} onRetry={reload} />
      </div>
    )
  }

  const { stats, sales, reviews } = data

  const salesTiles = [
    { label: 'Successful payments', value: sales.totalSales, icon: DollarSign, cls: 'bg-primary-50 text-primary-700' },
    { label: 'Completed orders', value: sales.completed, icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending shipments', value: sales.pendingShipments, icon: Clock3, cls: 'bg-amber-50 text-amber-700' },
    { label: 'Cancelled orders', value: sales.cancelled, icon: XCircle, cls: 'bg-rose-50 text-rose-700' },
    { label: 'Refunded orders', value: sales.refunded, icon: RotateCcw, cls: 'bg-violet-50 text-violet-700' },
  ]

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 2xl:grid-cols-8">
        <StatCard label="Total listings" value={stats.totalListings} icon={Package} tone="primary" href="/dashboard/seller/listings" />
        <StatCard label="Active listings" value={stats.activeListings} icon={CheckCircle2} tone="emerald" href="/dashboard/seller/listings" />
        <StatCard label="Pending listings" value={stats.pendingListings} icon={Clock3} tone="amber" href="/dashboard/seller/listings" />
        <StatCard label="Sold listings" value={stats.soldListings} icon={PackageCheck} tone="violet" href="/dashboard/seller/listings" />
        <StatCard label="Total orders" value={stats.totalOrders} icon={ShoppingBag} tone="primary" href="/dashboard/seller/sales" />
        <StatCard label="Total sales revenue" value={formatPrice(stats.totalRevenue)} icon={DollarSign} tone="secondary" href="/dashboard/seller/sales" />
        <StatCard label="Pending shipments" value={stats.pendingShipments} icon={Truck} tone="rose" href="/dashboard/seller/sales" />
        <StatCard label="Total reviews" value={stats.totalReviews} icon={Star} tone="amber" href="/dashboard/seller/reviews" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RevenuePanel series={data.revenue} />

        <Panel title="Sales analytics" description="Based on verified payments and order statuses">
          <div className="grid grid-cols-2 gap-3">
            {salesTiles.map(({ label, value, icon: Icon, cls }) => (
              <div key={label} className="rounded-xl border border-ink-100 p-3.5">
                <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg', cls)}>
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <p className="mt-3 text-xs text-ink-500">{label}</p>
                <p className="font-heading text-xl font-bold tabular-nums text-ink-900">{value}</p>
              </div>
            ))}
          </div>
          {sales.refunded > 0 && (
            <p className="mt-3 text-xs text-ink-500">
              {sales.refunded} refunded {sales.refunded === 1 ? 'order has' : 'orders have'} refunded amounts excluded
              from revenue.
            </p>
          )}
        </Panel>
      </div>

      <OrderStatusOverview
        counts={data.orderStatus}
        href="/dashboard/seller/sales"
        description="Orders received by lifecycle status. Payment status is tracked separately."
      />

      <Panel
        title="My recent listings"
        action={<PanelLink href="/dashboard/seller/listings">View all</PanelLink>}
      >
        {data.recentListings.length === 0 ? (
          <EmptyBlock
            icon={Package}
            title="You have no listings yet"
            text="Create your first listing to start selling."
            action={
              <Button render={<Link href="/dashboard/seller/listings/create" />} className="bg-primary-700 text-white hover:bg-primary-900">
                <PlusCircle className="h-4 w-4" aria-hidden />
                Create listing
              </Button>
            }
          />
        ) : (
          <div className="-mx-4 overflow-x-auto sm:-mx-5">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-y border-ink-100 bg-ink-50/80 text-xs font-semibold text-ink-600">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {data.recentListings.map((listing) => (
                  <tr key={listing.id} className="hover:bg-ink-50/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Thumb src={listing.image} size="h-11 w-11" />
                        <span className="block max-w-[220px] truncate font-semibold text-ink-900">{listing.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-ink-900">{formatPrice(listing.price)}</td>
                    <td className="px-4 py-3 tabular-nums text-ink-700">{listing.views.toLocaleString('en-BD')}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={listing.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-500">
                      {listing.createdAt ? formatDate(listing.createdAt) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {listing.status === 'approved' && (
                          <Button
                            render={<Link href={`/browse-listings/${listing.id}`} />}
                            variant="outline"
                            size="icon-sm"
                            aria-label={`View ${listing.title}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                        {listing.status !== 'sold' && (
                          <Button
                            render={<Link href={`/dashboard/seller/listings/${listing.id}/edit`} />}
                            variant="outline"
                            size="icon-sm"
                            aria-label={`Edit ${listing.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <RecentOrdersTable
        orders={data.recentOrders}
        variant="seller"
        viewAllHref="/dashboard/seller/sales"
        emptyText="When buyers purchase your listings, their orders will appear here."
      />

      <Panel
        title="Customer reviews"
        action={<PanelLink href="/dashboard/seller/reviews">View all reviews</PanelLink>}
      >
        {reviews.total === 0 ? (
          <EmptyBlock
            icon={Star}
            title="No customer reviews yet"
            text="Feedback appears here after buyers review delivered orders."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-4">
              <div className="flex items-baseline gap-2">
                <p className="font-heading text-4xl font-bold tracking-tight text-ink-900">
                  {reviews.average.toFixed(1)}
                </p>
                <span className="text-sm text-ink-500">/ 5</span>
              </div>
              <div className="mt-2">
                <Stars value={reviews.average} />
              </div>
              <p className="mt-1.5 text-sm text-ink-600">
                {reviews.total} {reviews.total === 1 ? 'review' : 'reviews'}
              </p>
              <div className="mt-4">
                <RatingDistribution distribution={reviews.distribution} total={reviews.total} />
              </div>
            </div>

            <ul className="space-y-3">
              {reviews.latest.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </ul>
          </div>
        )}
      </Panel>

      <QuickActions items={QUICK_ACTIONS} />
    </div>
  )
}