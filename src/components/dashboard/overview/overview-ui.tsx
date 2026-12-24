
'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CircleAlertIcon,
  EllipsisIcon,
  ImageOff,
  Inbox,
  type LucideIcon,
} from 'lucide-react'

import { formatDate, formatPrice } from '@/components/public/listing-details/format'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import type { OrderStatusCounts, OverviewOrder, PopularCategory } from '@/lib/api/overview'
import { cn } from '@/lib/utils'

/* -------------------------------- header --------------------------------- */

export function OverviewHeader({
  eyebrow,
  title,
  subtitle,
  dateLabel,
  badge,
  bellHref,
  bellCount,
}: {
  eyebrow: string
  title: string
  subtitle: string
  dateLabel: string
  badge?: ReactNode
  bellHref: string
  bellCount: number
}) {
  const notificationCount = Math.max(0, bellCount || 0)

  return (
    <section className="rounded-2xl bg-ink-900 p-6 text-white shadow-sm sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-secondary-400">{eyebrow}</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-200 sm:text-base">
            {subtitle}
          </p>
          {badge && <div className="mt-4">{badge}</div>}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-ink-100 sm:text-sm">
            <CalendarDays className="h-4 w-4 text-secondary-300" aria-hidden />
            {dateLabel}
          </span>

          <Link
            href={bellHref}
            aria-label={
              notificationCount > 0
                ? `${notificationCount} items need your attention`
                : 'Notifications'
            }
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
          >
            <Bell className="h-5 w-5" aria-hidden />

            {notificationCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-400 px-1 text-[11px] font-bold text-ink-900">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ stat cards -------------------------------- */

const TONES = {
  primary: 'bg-primary-50 text-primary-700',
  secondary: 'bg-secondary-100 text-secondary-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  violet: 'bg-violet-50 text-violet-700',
} as const

export type Tone = keyof typeof TONES

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'primary',
  hint,
  href,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  tone?: Tone
  hint?: string
  href?: string
}) {
  const body = (
    <div className="flex h-full flex-col gap-2.5 rounded-2xl border border-ink-100 bg-white p-3.5 shadow-xs transition-colors hover:border-ink-200 sm:flex-row sm:items-start sm:gap-3.5 sm:p-4">
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11',
          TONES[tone],
        )}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-medium leading-snug text-ink-500">{label}</p>

        <p className="mt-1 break-words font-heading text-xl font-bold tabular-nums text-ink-900 sm:text-2xl">
          {typeof value === 'number'
            ? value.toLocaleString('en-BD')
            : value}
        </p>

        {hint && (
          <p className="mt-0.5 break-words text-xs leading-snug text-ink-500">{hint}</p>
        )}
      </div>
    </div>
  )

  return href ? (
    <Link
      href={href}
      className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
    >
      {body}
    </Link>
  ) : (
    body
  )
}

/* -------------------------------- panels ---------------------------------- */

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink-900">{title}</h3>
          {description && (
            <p className="mt-0.5 text-xs text-ink-500">{description}</p>
          )}
        </div>
        {action}
      </div>

      <div className="mt-4">{children}</div>
    </section>
  )
}

export function PanelLink({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
    >
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  )
}

/* -------------------------------- empty state ----------------------------- */

export function EmptyBlock({
  icon: Icon = Inbox,
  title,
  text,
  action,
}: {
  icon?: LucideIcon
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-ink-200 bg-ink-50/60 px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary-700 ring-1 ring-ink-100">
        <Icon className="h-6 w-6" aria-hidden />
      </span>

      <p className="mt-3 font-semibold text-ink-900">{title}</p>

      {text && (
        <p className="mt-1 max-w-xs text-sm text-ink-500">{text}</p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* -------------------------------- error state ----------------------------- */

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
      <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />

      <h2 className="mt-3 text-lg font-semibold text-ink-900">
        Couldn&apos;t load your dashboard
      </h2>

      <p className="mt-1 text-sm text-ink-500">{message}</p>

      <Button type="button" onClick={onRetry} className="mt-5">
        Try again
      </Button>
    </div>
  )
}

/* -------------------------------- skeleton -------------------------------- */

export function OverviewSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div
        className={cn(
          'grid grid-cols-2 gap-4',
          cards >= 8
            ? 'lg:grid-cols-4 2xl:grid-cols-8'
            : cards >= 6
              ? 'lg:grid-cols-3 xl:grid-cols-6'
              : cards === 5
                ? 'lg:grid-cols-3 xl:grid-cols-5'
                : 'xl:grid-cols-4',
        )}
      >
        {Array.from({ length: cards }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>

      <Skeleton className="h-72 rounded-2xl" />

      <span className="sr-only">Loading dashboard...</span>
    </div>
  )
}

/* ------------------------------- quick actions ---------------------------- */

export function QuickActions({
  items,
}: {
  items: { label: string; href: string; icon: LucideIcon }[]
}) {
  return (
    <Panel title="Quick actions" description="Jump straight to what you need.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group flex flex-col items-center gap-2.5 rounded-xl border border-ink-100 bg-ink-50/60 p-4 text-center transition-colors hover:border-primary-600 hover:bg-primary-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary-700 ring-1 ring-ink-100 transition-colors group-hover:bg-primary-700 group-hover:text-white">
              <Icon className="h-5 w-5" aria-hidden />
            </span>

            <span className="text-xs font-semibold text-ink-800 sm:text-sm">
              {label}
            </span>
          </Link>
        ))}
      </div>
    </Panel>
  )
}

/* -------------------------------- badges ---------------------------------- */

const STATUS_BADGE: Record<string, string> = {
  unpaid: 'bg-amber-50 text-amber-800 ring-amber-200',
  paid: 'bg-primary-50 text-primary-800 ring-primary-200',
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 ring-blue-200',
  shipped: 'bg-sky-50 text-sky-800 ring-sky-200',
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  refunded: 'bg-violet-50 text-violet-800 ring-violet-200',
  cancelled: 'bg-ink-100 text-ink-700 ring-ink-200',
  failed: 'bg-rose-50 text-rose-800 ring-rose-200',
  approved: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  rejected: 'bg-rose-50 text-rose-800 ring-rose-200',
  sold: 'bg-ink-100 text-ink-700 ring-ink-200',
}

export function StatusPill({ status }: { status: string }) {
  const normalizedStatus = (status || '').trim().toLowerCase()

  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1',
        STATUS_BADGE[normalizedStatus] ??
          'bg-ink-100 text-ink-700 ring-ink-200',
      )}
    >
      {normalizedStatus || 'Unknown'}
    </span>
  )
}

/* -------------------------------- thumbnail ------------------------------- */

export function Thumb({
  src,
  size = 'h-10 w-10',
}: {
  src: string | null
  size?: string
}) {
  const [imageError, setImageError] = useState(false)

  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-50 ring-1 ring-ink-100',
        size,
      )}
    >
      {src && !imageError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <ImageOff className="h-4 w-4 text-ink-300" aria-hidden />
      )}
    </span>
  )
}

/* ---------------------------- order status tiles --------------------------- */

const ORDER_TILES: {
  key: keyof OrderStatusCounts
  label: string
  tone: string
}[] = [
  { key: 'pending', label: 'Pending', tone: 'text-amber-700' },
  { key: 'confirmed', label: 'Confirmed', tone: 'text-blue-700' },
  { key: 'shipped', label: 'Shipped', tone: 'text-sky-700' },
  { key: 'delivered', label: 'Delivered', tone: 'text-emerald-700' },
  { key: 'refunded', label: 'Refunded', tone: 'text-violet-700' },
  { key: 'cancelled', label: 'Cancelled', tone: 'text-ink-700' },
]

export function OrderStatusOverview({
  counts,
  href,
  title = 'Order summary',
  description,
}: {
  counts: OrderStatusCounts
  href: string
  title?: string
  description?: string
}) {
  return (
    <Panel
      title={title}
      description={description}
      action={<PanelLink href={href}>View orders</PanelLink>}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ORDER_TILES.map((tile) => (
          <div
            key={tile.key}
            className="rounded-xl bg-ink-50/80 px-3.5 py-3"
          >
            <p className="text-xs text-ink-500">{tile.label}</p>
            <p
              className={cn(
                'mt-1 font-heading text-xl font-bold tabular-nums',
                tile.tone,
              )}
            >
              {(counts?.[tile.key] ?? 0).toLocaleString('en-BD')}
            </p>
          </div>
        ))}
      </div>
    </Panel>
  )
}

/* ----------------------------- recent orders table ------------------------- */

type Variant = 'admin' | 'seller' | 'buyer'

const orderCode = (id: string) =>
  id ? `ORD-${id.slice(-8).toUpperCase()}` : 'ORD-UNKNOWN'

export function RecentOrdersTable({
  orders,
  variant,
  viewAllHref,
  emptyText,
}: {
  orders: OverviewOrder[]
  variant: Variant
  viewAllHref: string
  emptyText: string
}) {
  const detailsHref =
    variant === 'admin' ? '/dashboard/admin/orders' : viewAllHref

  return (
    <Panel
      title="Recent orders"
      description="Your latest order activity."
      action={<PanelLink href={viewAllHref}>View all</PanelLink>}
    >
      {orders.length === 0 ? (
        <EmptyBlock title="No orders yet" text={emptyText} />
      ) : (
        <div className="-mx-4 overflow-x-auto sm:-mx-5">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-y border-ink-100 bg-ink-50/80 text-xs font-semibold text-ink-600">
              <tr>
                {variant === 'admin' && (
                  <th className="px-4 py-3">Order ID</th>
                )}
                <th className="px-4 py-3">Product</th>
                {variant !== 'buyer' && (
                  <th className="px-4 py-3">Buyer</th>
                )}
                {variant !== 'seller' && (
                  <th className="px-4 py-3">Seller</th>
                )}
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Order status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">
                  {variant === 'admin' ? 'Actions' : 'Details'}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-ink-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-ink-50/40">
                  {variant === 'admin' && (
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-700">
                      {orderCode(order.id)}
                    </td>
                  )}

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Thumb src={order.image} />
                      <span className="block max-w-[190px] truncate font-semibold text-ink-900">
                        {order.title}
                      </span>
                    </div>
                  </td>

                  {variant !== 'buyer' && (
                    <td className="px-4 py-3 text-ink-700">
                      {order.buyerName || '—'}
                    </td>
                  )}

                  {variant !== 'seller' && (
                    <td className="px-4 py-3 text-ink-700">
                      {order.sellerName || '—'}
                    </td>
                  )}

                  <td className="px-4 py-3 font-bold tabular-nums text-ink-900">
                    {formatPrice(order.total)}
                  </td>

                  <td className="px-4 py-3">
                    <StatusPill status={order.status} />
                  </td>

                  <td className="px-4 py-3">
                    <StatusPill status={order.paymentStatus} />
                  </td>

                  <td className="px-4 py-3 text-xs text-ink-500">
                    {order.createdAt ? formatDate(order.createdAt) : '—'}
                  </td>

                  <td className="px-4 py-3 text-right">
                    {variant === 'admin' ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Actions for ${order.title}`}
                            />
                          }
                        >
                          <EllipsisIcon className="h-4 w-4" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem
                            nativeButton={false}
                            render={
                              <Link href="/dashboard/admin/orders" />
                            }
                          >
                            View orders
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            nativeButton={false}
                            render={
                              <Link href="/dashboard/admin/transactions" />
                            }
                          >
                            View transaction
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            nativeButton={false}
                            render={
                              <Link
                                href={`/browse-listings/${order.listingId}`}
                              />
                            }
                          >
                            View listing
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <Link
                        href={detailsHref}
                        className="text-xs font-semibold text-primary-700 hover:underline sm:text-sm"
                      >
                        View details
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

/* ---------------------------- popular categories --------------------------- */

export function PopularCategoriesPanel({
  categories,
  className,
  title = 'Popular categories',
  description = 'Approved listings grouped by category.',
}: {
  categories: PopularCategory[]
  className?: string
  title?: string
  description?: string
}) {
  const max = Math.max(
    1,
    ...categories.map((category) => Math.max(0, category.count)),
  )

  return (
    <Panel
      title={title}
      description={description}
      className={className}
    >
      {categories.length === 0 ? (
        <EmptyBlock
          title="No category data yet"
          text="Popular categories appear once approved listings are live."
        />
      ) : (
        <ol className="space-y-2.5">
          {categories.map((category, index) => {
            const count = Math.max(0, category.count || 0)
            const progress = Math.max(
              4,
              Math.min(100, Math.round((count / max) * 100)),
            )

            return (
              <li
                key={category.id}
                className="flex items-center gap-3"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-xs font-bold text-ink-600">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/categories/${category.slug || category.id}`}
                      className="truncate text-sm font-medium text-ink-800 hover:text-primary-800"
                    >
                      {category.name}
                    </Link>

                    <span className="shrink-0 text-xs font-semibold tabular-nums text-ink-600">
                      {count.toLocaleString('en-BD')}
                    </span>
                  </div>

                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-ink-100">
                    <span
                      className="block h-full rounded-full bg-primary-600"
                      style={{ width: `${progress}%` }}
                    />
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}
