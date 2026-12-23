import type { Order } from '@/lib/api/orders'

export const SHIPMENT_FILTERS = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
] as const

export type ShipmentFilter = (typeof SHIPMENT_FILTERS)[number]

export type ShipmentAction =
  | 'confirm'
  | 'ship'
  | 'waiting-payment'
  | 'waiting-buyer'
  | 'completed'
  | 'unavailable'

export function isShipmentFilter(value: unknown): value is ShipmentFilter {
  return SHIPMENT_FILTERS.includes(value as ShipmentFilter)
}

/**
 * Resolves the seller's next allowed action from the server-confirmed order
 * state. Unpaid orders never expose confirm or ship actions.
 */
export function getShipmentAction(
  order: Pick<Order, 'status' | 'paymentStatus'>,
): ShipmentAction {
  if (order.status === 'delivered') return 'completed'
  if (order.status === 'cancelled' || order.status === 'refunded') {
    return 'unavailable'
  }
  if (order.status === 'shipped') {
    return order.paymentStatus === 'paid'
      ? 'waiting-buyer'
      : 'waiting-payment'
  }
  if (order.paymentStatus !== 'paid') return 'waiting-payment'
  if (order.status === 'pending') return 'confirm'
  if (order.status === 'confirmed') return 'ship'
  return 'unavailable'
}

export const SHIPMENT_FILTER_EMPTY: Record<
  ShipmentFilter,
  { title: string; text: string }
> = {
  pending: {
    title: 'No orders awaiting confirmation',
    text: 'Paid orders that need seller confirmation will appear here.',
  },
  confirmed: {
    title: 'No orders awaiting shipment',
    text: 'Confirmed paid orders that need to be shipped will appear here.',
  },
  shipped: {
    title: 'No orders in transit',
    text: 'Orders you mark as shipped will stay here until the buyer confirms delivery.',
  },
  delivered: {
    title: 'No delivered orders yet',
    text: 'Completed deliveries will appear here for your records.',
  },
}
