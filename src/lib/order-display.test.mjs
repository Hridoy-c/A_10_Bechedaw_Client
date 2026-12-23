import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  deliveryRecipient,
  formatDeliveryAddress,
  getOrderTimeline,
  orderStatusBadge,
  orderStatusLabel,
  paymentStatusBadge,
  paymentStatusLabel,
} from './order-display.ts'

describe('order display helpers', () => {
  it('labels known statuses and falls back safely for unknown values', () => {
    assert.equal(orderStatusLabel('pending'), 'Pending')
    assert.equal(orderStatusLabel('delivered'), 'Delivered')
    assert.equal(orderStatusLabel('mystery'), 'mystery')
    assert.equal(paymentStatusLabel('paid'), 'Paid')
    assert.equal(paymentStatusLabel(undefined), 'Unpaid')
    assert.equal(orderStatusBadge('unknown'), 'bg-ink-100 text-ink-700 ring-ink-200')
    assert.ok(paymentStatusBadge('paid').includes('emerald'))
  })

  it('formats the recipient and real delivery address fields', () => {
    assert.equal(deliveryRecipient(null), 'Not provided')
    assert.equal(deliveryRecipient({ fullName: 'Ayesha', name: 'Old' }), 'Ayesha')
    assert.equal(deliveryRecipient({ name: 'Ayesha' }), 'Ayesha')
    assert.equal(formatDeliveryAddress(null), 'No delivery address provided')
    assert.equal(
      formatDeliveryAddress({
        address: 'House 12, Road 4',
        area: 'Dhanmondi',
        district: 'Dhaka',
        division: 'Dhaka',
        postalCode: '1209',
      }),
      'House 12, Road 4, Dhanmondi, Dhaka, Dhaka, 1209',
    )
  })

  it('builds the timeline from stored timestamps without inventing dates', () => {
    const steps = getOrderTimeline({
      status: 'pending',
      paymentStatus: 'paid',
      createdAt: '2026-12-01T10:00:00.000Z',
      paidAt: '2026-12-01T10:05:00.000Z',
      confirmedAt: null,
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      refundedAt: null,
      updatedAt: null,
    })

    assert.deepEqual(
      steps.map((step) => step.key),
      ['placed', 'paid', 'confirmed', 'shipped', 'delivered'],
    )
    assert.equal(steps[0].complete, true)
    assert.equal(steps[1].complete, true)
    assert.equal(steps[1].current, true)
    assert.equal(steps[2].complete, false)
    assert.equal(steps[2].date, null)
  })

  it('marks every completed stage and the latest current stage', () => {
    const steps = getOrderTimeline({
      status: 'delivered',
      paymentStatus: 'paid',
      createdAt: '2026-12-01T10:00:00.000Z',
      paidAt: '2026-12-01T10:05:00.000Z',
      confirmedAt: '2026-12-02T10:00:00.000Z',
      shippedAt: '2026-12-03T10:00:00.000Z',
      deliveredAt: '2026-12-04T10:00:00.000Z',
    })

    assert.equal(steps.every((step) => step.complete), true)
    assert.equal(steps.at(-1).key, 'delivered')
    assert.equal(steps.at(-1).current, true)
    assert.equal(steps.filter((step) => step.current).length, 1)
  })

  it('adds cancelled and refunded terminal stages', () => {
    const cancelled = getOrderTimeline({
      status: 'cancelled',
      paymentStatus: 'unpaid',
      createdAt: '2026-12-01T10:00:00.000Z',
      paidAt: null,
      cancelledAt: '2026-12-01T11:00:00.000Z',
      updatedAt: '2026-12-01T11:00:00.000Z',
    })
    assert.equal(cancelled.at(-1).key, 'cancelled')
    assert.equal(cancelled.at(-1).complete, true)
    assert.equal(cancelled.find((step) => step.key === 'paid').complete, false)

    const refunded = getOrderTimeline({
      status: 'refunded',
      paymentStatus: 'refunded',
      createdAt: '2026-12-01T10:00:00.000Z',
      paidAt: null,
      refundedAt: '2026-12-02T11:00:00.000Z',
    })
    assert.equal(refunded.at(-1).key, 'refunded')
    assert.equal(refunded.find((step) => step.key === 'paid').complete, true)
    assert.equal(refunded.at(-1).current, true)
  })
})
