import type {
  Order,
  OrderDelivery,
  OrderStatus,
  PaymentStatus,
} from '@/lib/api/orders'

export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 ring-blue-200',
  shipped: 'bg-violet-50 text-violet-800 ring-violet-200',
  delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-ink-100 text-ink-700 ring-ink-200',
  refunded: 'bg-slate-100 text-slate-700 ring-slate-200',
}

export const PAYMENT_STATUS_BADGE: Record<PaymentStatus, string> = {
  unpaid: 'bg-amber-50 text-amber-800 ring-amber-200',
  paid: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  failed: 'bg-rose-50 text-rose-800 ring-rose-200',
  refunded: 'bg-slate-100 text-slate-700 ring-slate-200',
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
}

export function orderStatusBadge(status: string) {
  return ORDER_STATUS_BADGE[status as OrderStatus] ?? 'bg-ink-100 text-ink-700 ring-ink-200'
}

export function paymentStatusBadge(status: string | undefined) {
  return (
    PAYMENT_STATUS_BADGE[status as PaymentStatus] ??
    'bg-ink-100 text-ink-700 ring-ink-200'
  )
}

export function orderStatusLabel(status: string) {
  return ORDER_STATUS_LABEL[status as OrderStatus] ?? status
}

export function paymentStatusLabel(status: string | undefined) {
  return PAYMENT_STATUS_LABEL[status as PaymentStatus] ?? status ?? 'Unpaid'
}

export function deliveryRecipient(delivery?: OrderDelivery | null) {
  return delivery?.fullName || delivery?.name || 'Not provided'
}

export function formatDeliveryAddress(delivery?: OrderDelivery | null) {
  if (!delivery) return 'No delivery address provided'
  return (
    [
      delivery.address,
      delivery.area,
      delivery.district,
      delivery.division,
      delivery.city,
      delivery.postalCode,
    ]
      .filter(Boolean)
      .join(', ') || 'No delivery address provided'
  )
}

export type OrderTimelineInput = Pick<
  Order,
  | 'status'
  | 'paymentStatus'
  | 'createdAt'
  | 'paidAt'
  | 'confirmedAt'
  | 'shippedAt'
  | 'deliveredAt'
  | 'cancelledAt'
  | 'refundedAt'
  | 'updatedAt'
>

export type OrderTimelineStep = {
  key: string
  label: string
  date: string | null
  complete: boolean
  current: boolean
}

/** Builds the real order timeline from stored status timestamps. */
export function getOrderTimeline(order: OrderTimelineInput): OrderTimelineStep[] {
  const status = order.status
  const paymentConfirmed =
    Boolean(order.paidAt) ||
    order.paymentStatus === 'paid' ||
    order.paymentStatus === 'refunded'

  const steps: Omit<OrderTimelineStep, 'current'>[] = [
    {
      key: 'placed',
      label: 'Order placed',
      date: order.createdAt,
      complete: Boolean(order.createdAt),
    },
    {
      key: 'paid',
      label: 'Payment confirmed',
      date: order.paidAt,
      complete: paymentConfirmed,
    },
    {
      key: 'confirmed',
      label: 'Seller confirmed',
      date: order.confirmedAt ?? null,
      complete:
        Boolean(order.confirmedAt) ||
        status === 'confirmed' ||
        status === 'shipped' ||
        status === 'delivered',
    },
    {
      key: 'shipped',
      label: 'Shipped',
      date: order.shippedAt ?? null,
      complete:
        Boolean(order.shippedAt) ||
        status === 'shipped' ||
        status === 'delivered',
    },
    {
      key: 'delivered',
      label: 'Delivered',
      date: order.deliveredAt ?? null,
      complete: status === 'delivered' || Boolean(order.deliveredAt),
    },
  ]

  if (status === 'cancelled') {
    steps.push({
      key: 'cancelled',
      label: 'Cancelled',
      date: order.cancelledAt ?? order.updatedAt ?? null,
      complete: true,
    })
  } else if (status === 'refunded') {
    steps.push({
      key: 'refunded',
      label: 'Refunded',
      date: order.refundedAt ?? order.updatedAt ?? null,
      complete: true,
    })
  }

  const activeIndex = steps.reduce(
    (latest, step, index) => (step.complete ? index : latest),
    0,
  )

  return steps.map((step, index) => ({
    ...step,
    current: index === activeIndex,
  }))
}
