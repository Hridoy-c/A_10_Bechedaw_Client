
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  CheckCircle2,
  Clock3,
  Compass,
  Eye,
  Heart,
  MessageSquarePlus,
  ShoppingBag,
  Star,
  Trash2,
  UserCog,
  Wallet,
} from 'lucide-react'

import ReviewModal from '@/components/dashboard/buyer/orders/review-modal'
import { ReviewCard } from '@/components/dashboard/reviews/review-card'
import RemoveWishlistDialog from '@/components/dashboard/wishlist/remove-wishlist-dialog'
import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import { removeFromWishlist } from '@/lib/actions/wishlist'
import { getBuyerOverview } from '@/lib/api/overview'
import type { Order } from '@/lib/api/orders'
import type { Review } from '@/lib/api/reviews'
import type { WishlistItem } from '@/lib/api/wishlist'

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
  Thumb,
} from './overview-ui'

import { useOverview } from './use-overview'

const QUICK_ACTIONS = [
  {
    label: 'Browse Listings',
    href: '/browse-listings',
    icon: Compass,
  },
  {
    label: 'My Orders',
    href: '/dashboard/buyer/orders',
    icon: ShoppingBag,
  },
  {
    label: 'My Wishlist',
    href: '/dashboard/buyer/wishlist',
    icon: Heart,
  },
  {
    label: 'My Reviews',
    href: '/dashboard/buyer/reviews',
    icon: Star,
  },
  {
    label: 'Profile Settings',
    href: '/dashboard/buyer/settings',
    icon: UserCog,
  },
]

const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'

export default function BuyerOverview({
  name,
  dateLabel,
}: {
  name: string
  dateLabel: string
}) {
  const {
    data,
    setData,
    loading,
    error,
    reload,
  } = useOverview(getBuyerOverview)

  const [pendingRemove, setPendingRemove] =
    useState<WishlistItem | null>(null)

  const [removing, setRemoving] = useState(false)

  const [reviewOrder, setReviewOrder] =
    useState<Order | null>(null)

  const [reviewOpen, setReviewOpen] = useState(false)

  const header = (
    <OverviewHeader
      eyebrow="Buyer dashboard"
      title={`Welcome back, ${name}`}
      subtitle="Keep track of your orders, saved items and the reviews you still owe."
      dateLabel={dateLabel}
      bellHref="/dashboard/buyer/orders"
      bellCount={
        data
          ? data.reviewReminderTotal + data.stats.activeOrders
          : 0
      }
    />
  )

  // Loading state
  if (loading && !data) {
    return (
      <div className="space-y-6">
        {header}
        <OverviewSkeleton cards={5} />
      </div>
    )
  }

  // Error state
  if (error || !data) {
    return (
      <div className="space-y-6">
        {header}

        <ErrorState
          message={error ?? 'No data returned.'}
          onRetry={reload}
        />
      </div>
    )
  }

  // Remove wishlist item
  const confirmRemove = async () => {
    if (!pendingRemove || removing) return

    const target = pendingRemove

    setRemoving(true)

    try {
      await removeFromWishlist(target.listingId)

      setData((current) => {
        if (!current) return current

        return {
          ...current,

          wishlist: current.wishlist.filter(
            (item) => item.listingId !== target.listingId,
          ),

          stats: {
            ...current.stats,
            wishlistItems: Math.max(
              0,
              current.stats.wishlistItems - 1,
            ),
          },
        }
      })

      toast.success('Removed from wishlist', {
        description: target.listing?.title,
      })

      setPendingRemove(null)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setRemoving(false)
    }
  }

  // Update dashboard after review is saved
  const handleReviewSaved = (
    orderId: string,
    review: Review,
  ) => {
    setData((current) => {
      if (!current) return current

      return {
        ...current,

        reviewReminders: current.reviewReminders.filter(
          (order) => order.id !== orderId,
        ),

        reviewReminderTotal: Math.max(
          0,
          current.reviewReminderTotal - 1,
        ),

        recentReviews: [
          review,
          ...current.recentReviews.filter(
            (item) => item.id !== review.id,
          ),
        ].slice(0, 4),
      }
    })
  }

  const { stats, recommended } = data

  return (
    <div className="space-y-6">
      {header}

      {/* Dashboard statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Total orders"
          value={stats.totalOrders}
          icon={ShoppingBag}
          tone="primary"
          href="/dashboard/buyer/orders"
        />

        <StatCard
          label="Total amount spent"
          value={formatPrice(stats.totalSpent)}
          icon={Wallet}
          tone="emerald"
          hint="Net of refunds"
          href="/dashboard/buyer/orders"
        />

        <StatCard
          label="Active orders"
          value={stats.activeOrders}
          icon={Clock3}
          tone="amber"
          hint="Pending, confirmed or shipped"
          href="/dashboard/buyer/orders"
        />

        <StatCard
          label="Completed orders"
          value={stats.completedOrders}
          icon={CheckCircle2}
          tone="violet"
          hint="Delivered"
          href="/dashboard/buyer/orders"
        />

        <StatCard
          label="Wishlist items"
          value={stats.wishlistItems}
          icon={Heart}
          tone="rose"
          href="/dashboard/buyer/wishlist"
        />
      </div>

      {/* Order status */}
      <OrderStatusOverview
        counts={data.orderStatus}
        href="/dashboard/buyer/orders"
      />

      {/* Recent orders */}
      <RecentOrdersTable
        orders={data.recentOrders}
        variant="buyer"
        viewAllHref="/dashboard/buyer/orders"
        emptyText="Explore verified listings and your purchases will appear here."
      />

      {/* Recent reviews */}
      <Panel
        title="Recent reviews"
        description="Your latest feedback on delivered orders."
        action={
          <PanelLink href="/dashboard/buyer/reviews">
            View all reviews
          </PanelLink>
        }
      >
        {data.recentReviews.length === 0 ? (
          <EmptyBlock
            icon={Star}
            title="No reviews yet"
            text="Reviews you write for delivered orders will appear here."
          />
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {data.recentReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                showSeller
              />
            ))}
          </ul>
        )}
      </Panel>

      {/* Wishlist and review reminders */}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel
          title="My wishlist"
          description="Your latest saved items."
          action={
            <PanelLink href="/dashboard/buyer/wishlist">
              View all wishlist
            </PanelLink>
          }
        >
          {data.wishlist.length === 0 ? (
            <EmptyBlock
              icon={Heart}
              title="Your wishlist is empty"
              text="Tap the heart on any listing to save it here."
              action={
                <Button
                  render={<Link href="/browse-listings" />}
                  variant="outline"
                >
                  Browse listings
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {data.wishlist.map((item) => {
                // A wishlist item may refer to a deleted listing.
                const listing = item.listing

                if (!listing) {
                  return null
                }

                return (
                  <li
                    key={item.listingId}
                    className="flex flex-col gap-3 rounded-xl border border-ink-100 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Thumb
                        src={listing.image}
                        size="h-14 w-14"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">
                          {listing.title}
                        </p>

                        <p className="font-heading text-sm font-bold text-primary-900">
                          {formatPrice(listing.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        render={
                          <Link
                            href={`/browse-listings/${listing.id}`}
                          />
                        }
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <Eye
                          className="h-3.5 w-3.5"
                          aria-hidden
                        />
                        View
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPendingRemove(item)}
                        className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                        aria-label={`Remove ${listing.title} from wishlist`}
                      >
                        <Trash2
                          className="h-3.5 w-3.5"
                          aria-hidden
                        />
                        Remove
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        {/* Review reminder */}
        <Panel
          title="Review reminder"
          description={
            data.reviewReminderTotal > 0
              ? `${data.reviewReminderTotal} delivered ${
                  data.reviewReminderTotal === 1
                    ? 'order is'
                    : 'orders are'
                } waiting for your review.`
              : 'Delivered orders you have not reviewed yet.'
          }
        >
          {data.reviewReminders.length === 0 ? (
            <EmptyBlock
              icon={Star}
              title="You're all caught up"
              text="No delivered orders are waiting for a review."
            />
          ) : (
            <ul className="space-y-3">
              {data.reviewReminders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center gap-3 rounded-xl border border-ink-100 p-3"
                >
                  <Thumb
                    src={order.image}
                    size="h-12 w-12"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">
                      {order.title}
                    </p>

                    <p className="text-xs text-ink-500">
                      {order.deliveredAt
                        ? `Delivered ${formatDate(order.deliveredAt)}`
                        : 'Delivered'}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setReviewOrder(order)
                      setReviewOpen(true)
                    }}
                    className="bg-primary-700 text-white hover:bg-primary-900"
                  >
                    <MessageSquarePlus
                      className="h-3.5 w-3.5"
                      aria-hidden
                    />
                    Write a review
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Recommendations */}
      <Panel
        title="Recommended for you"
        description="Fresh finds from approved sellers."
        action={
          <Button
            render={<Link href="/browse-listings" />}
            className="bg-primary-700 text-white hover:bg-primary-900"
          >
            <Compass className="h-4 w-4" aria-hidden />
            Explore listings
          </Button>
        }
      >
        <div className="space-y-6">
          {/* Popular categories */}
          {recommended.categories.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
                Popular categories
              </p>

              <div className="flex flex-wrap gap-2">
                {recommended.categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/categories/${category.slug}`}
                    className="rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-700 transition-colors hover:border-primary-700 hover:text-primary-800"
                  >
                    {category.name}

                    <span className="ml-1.5 text-xs text-ink-400">
                      {category.count}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Featured and recent listings */}
          {(
            [
              ['Featured products', recommended.featured],
              ['Recently added', recommended.recent],
            ] as const
          ).map(([title, items]) =>
            items.length === 0 ? null : (
              <div key={title}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
                  {title}
                </p>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/browse-listings/${item.id}`}
                        className="group flex h-full flex-col overflow-hidden rounded-xl border border-ink-100 transition-colors hover:border-primary-600"
                      >
                        <div className="aspect-[4/3] bg-ink-50">
                          {item.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          )}
                        </div>

                        <div className="p-3">
                          <p className="truncate text-sm font-semibold text-ink-900">
                            {item.title}
                          </p>

                          <p className="font-heading text-sm font-bold text-primary-900">
                            {formatPrice(item.price)}
                          </p>

                          <p className="truncate text-xs text-ink-500">
                            {[item.category, item.location]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}

          {recommended.featured.length === 0 &&
            recommended.recent.length === 0 && (
              <EmptyBlock
                title="No listings to recommend yet"
                text="Check back soon for new items."
              />
            )}
        </div>
      </Panel>

      {/* Quick actions */}
      <QuickActions items={QUICK_ACTIONS} />

      {/* Wishlist remove dialog */}
      <RemoveWishlistDialog
        item={pendingRemove}
        removing={removing}
        onCancel={() => setPendingRemove(null)}
        onConfirm={confirmRemove}
      />

      {/* Review modal */}
      <ReviewModal
        key={`${reviewOrder?.id ?? 'none'}-${reviewOrder?.review?.id ?? 'new'}-${reviewOpen}`}
        order={reviewOrder}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        onSaved={handleReviewSaved}
        onDeleted={() => {}}
      />
    </div>
  )
}
