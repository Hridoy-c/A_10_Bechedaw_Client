'use client'

import Link from 'next/link'
import {
  ArrowLeftRight,
  BadgeCheck,
  ClipboardList,
  DollarSign,
  ListChecks,
  Package,
  ShoppingBag,
  Star,
  StoreIcon,
  Tags,
  TriangleAlert,
  UserPlus,
  Users,
  UsersIcon,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { getAdminOverview, type ActivityType } from '@/lib/api/overview'

import {
  DonutPanel,
  ListingTrendsPanel,
  OrdersBarPanel,
  RevenuePanel,
  UserGrowthPanel,
} from './overview-charts'
import {
  EmptyBlock,
  ErrorState,
  OrderStatusOverview,
  OverviewHeader,
  OverviewSkeleton,
  Panel,
  PopularCategoriesPanel,
  QuickActions,
  RecentOrdersTable,
  StatCard,
} from './overview-ui'
import { useOverview } from './use-overview'

const ACTIVITY_ICON: Record<ActivityType, { icon: LucideIcon; tone: string }> = {
  user: { icon: UserPlus, tone: 'bg-primary-50 text-primary-700' },
  seller_application: { icon: StoreIcon, tone: 'bg-amber-50 text-amber-700' },
  listing: { icon: Package, tone: 'bg-violet-50 text-violet-700' },
  order: { icon: ShoppingBag, tone: 'bg-secondary-100 text-secondary-700' },
  payment: { icon: Wallet, tone: 'bg-emerald-50 text-emerald-700' },
}

const QUICK_ACTIONS = [
  { label: 'Manage Users', href: '/dashboard/admin/users', icon: UsersIcon },
  { label: 'Manage Sellers', href: '/dashboard/admin/sellers', icon: BadgeCheck },
  { label: 'Manage Listings', href: '/dashboard/admin/listings', icon: ListChecks },
  { label: 'Manage Orders', href: '/dashboard/admin/orders', icon: ClipboardList },
  { label: 'Manage Transactions', href: '/dashboard/admin/transactions', icon: ArrowLeftRight },
  { label: 'Manage Categories', href: '/dashboard/admin/categories', icon: Tags },
]

export default function AdminOverview({ name, dateLabel }: { name: string; dateLabel: string }) {
  const { data, loading, error, reload } = useOverview(getAdminOverview)

  const attention = data
    ? data.pending.sellerApplications + data.pending.listings + data.pending.failedPayments
    : 0

  const header = (
    <OverviewHeader
      eyebrow="Admin dashboard"
      title={`Welcome, ${name}`}
      subtitle="Platform-wide statistics, analytics and the items that need your review."
      dateLabel={dateLabel}
      bellHref="/dashboard/admin/sellers"
      bellCount={attention}
    />
  )

  if (loading && !data) {
    return (
      <div className="space-y-6">
        {header}
        <OverviewSkeleton />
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

  const { stats, pending } = data

  const pendingRows = [
    {
      label: 'Pending seller applications',
      value: pending.sellerApplications,
      href: '/dashboard/admin/sellers',
      icon: StoreIcon,
    },
    {
      label: 'Pending listing approvals',
      value: pending.listings,
      href: '/dashboard/admin/listings',
      icon: ListChecks,
    },
    {
      label: 'Reported reviews (low ratings)',
      value: pending.lowRatedReviews,
      href: '/dashboard/admin/reviews',
      icon: Star,
    },
    {
      label: 'Failed payments',
      value: pending.failedPayments,
      href: '/dashboard/admin/transactions',
      icon: TriangleAlert,
    },
  ]

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total users" value={stats.totalUsers} icon={Users} tone="primary" href="/dashboard/admin/users" />
        <StatCard label="Total sellers" value={stats.totalSellers} icon={StoreIcon} tone="violet" href="/dashboard/admin/sellers" />
        <StatCard label="Total listings" value={stats.totalListings} icon={Package} tone="secondary" href="/dashboard/admin/listings" />
        <StatCard label="Total orders" value={stats.totalOrders} icon={ShoppingBag} tone="amber" href="/dashboard/admin/orders" />
        <StatCard
          label="Total revenue"
          value={formatPrice(stats.totalRevenue)}
          icon={DollarSign}
          tone="emerald"
          hint={`${data.paymentSummary.successfulPayments.toLocaleString('en-BD')} successful payments`}
          href="/dashboard/admin/transactions"
        />
        <StatCard
          label="Pending applications"
          value={stats.pendingSellerApplications}
          icon={BadgeCheck}
          tone="rose"
          href="/dashboard/admin/sellers"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RevenuePanel series={data.revenue} />
        <DonutPanel
          title="Payment status"
          description="Orders grouped by their payment status across all checkouts"
          centerLabel="orders"
          items={[
            { key: 'paid', label: 'Paid', value: data.paymentStatus.paid, color: '#059669' },
            { key: 'unpaid', label: 'Unpaid', value: data.paymentStatus.unpaid, color: '#d97706' },
            { key: 'failed', label: 'Failed', value: data.paymentStatus.failed, color: '#e11d48' },
            { key: 'refunded', label: 'Refunded', value: data.paymentStatus.refunded, color: '#7c3aed' },
          ]}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <OrdersBarPanel data={data.ordersSeries} />
        <UserGrowthPanel data={data.userGrowth} />
        <DonutPanel
          title="Listings status"
          description="Across the marketplace"
          centerLabel="listings"
          items={[
            { key: 'approved', label: 'Approved', value: data.listingStatus.approved, color: '#059669' },
            { key: 'pending', label: 'Pending', value: data.listingStatus.pending, color: '#d97706' },
            { key: 'rejected', label: 'Rejected', value: data.listingStatus.rejected, color: '#e11d48' },
            { key: 'sold', label: 'Sold', value: data.listingStatus.sold, color: '#64748b' },
          ]}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <OrdersBarPanel
          title="Monthly order trends"
          description="Orders placed per month and their current status (last 6 months)"
          data={data.monthlyOrders}
        />
        <ListingTrendsPanel data={data.monthlyListings} />
      </div>

      <OrderStatusOverview
        counts={data.orderStatus}
        href="/dashboard/admin/orders"
        title="Order status distribution"
        description="Orders by lifecycle status. Payment status is tracked separately."
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <PopularCategoriesPanel categories={data.popularCategories} />

        <Panel title="Pending actions" description="Items waiting for an admin decision.">
          <ul className="divide-y divide-ink-100">
            {pendingRows.map(({ label, value, href, icon: Icon }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="flex items-center gap-3 py-3 transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-600">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-800">{label}</span>
                  <span
                    className={
                      value > 0
                        ? 'rounded-full bg-secondary-100 px-2.5 py-0.5 text-sm font-bold tabular-nums text-secondary-700'
                        : 'rounded-full bg-ink-50 px-2.5 py-0.5 text-sm font-semibold tabular-nums text-ink-400'
                    }
                  >
                    {value}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Recent activities" description="Latest events across the platform.">
          {data.activities.length === 0 ? (
            <EmptyBlock title="No activity yet" text="New users, listings and orders will show up here." />
          ) : (
            <ul className="space-y-1">
              {data.activities.map((activity) => {
                const { icon: Icon, tone } = ACTIVITY_ICON[activity.type]
                return (
                  <li key={activity.id}>
                    <Link
                      href={activity.href}
                      className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-ink-50"
                    >
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink-900">{activity.title}</span>
                        <span className="block truncate text-xs text-ink-500">{activity.detail}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        {activity.amount != null && (
                          <span className="block text-sm font-bold tabular-nums text-ink-900">
                            {formatPrice(activity.amount)}
                          </span>
                        )}
                        <span className="block text-xs text-ink-500">{formatDate(activity.date)}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>
      </div>

      <RecentOrdersTable
        orders={data.recentOrders}
        variant="admin"
        viewAllHref="/dashboard/admin/orders"
        emptyText="Orders will appear here once buyers start checking out."
      />

      <QuickActions items={QUICK_ACTIONS} />
    </div>
  )
}
