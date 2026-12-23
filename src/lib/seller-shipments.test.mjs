import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  SHIPMENT_FILTERS,
  SHIPMENT_FILTER_EMPTY,
  getShipmentAction,
  isShipmentFilter,
} from './seller-shipments.ts'

describe('seller shipment helpers', () => {
  it('supports pending, confirmed, shipped and delivered filters', () => {
    assert.deepEqual([...SHIPMENT_FILTERS], [
      'pending',
      'confirmed',
      'shipped',
      'delivered',
    ])
    assert.equal(isShipmentFilter('pending'), true)
    assert.equal(isShipmentFilter('all'), false)
    assert.equal(isShipmentFilter(undefined), false)
  })

  it('resolves the next allowed action from server-confirmed state', () => {
    assert.equal(
      getShipmentAction({ status: 'pending', paymentStatus: 'paid' }),
      'confirm',
    )
    assert.equal(
      getShipmentAction({ status: 'confirmed', paymentStatus: 'paid' }),
      'ship',
    )
    assert.equal(
      getShipmentAction({ status: 'shipped', paymentStatus: 'paid' }),
      'waiting-buyer',
    )
    assert.equal(
      getShipmentAction({ status: 'delivered', paymentStatus: 'paid' }),
      'completed',
    )
  })

  it('never exposes confirm or ship actions for unpaid orders', () => {
    assert.equal(
      getShipmentAction({ status: 'pending', paymentStatus: 'unpaid' }),
      'waiting-payment',
    )
    assert.equal(
      getShipmentAction({ status: 'confirmed', paymentStatus: 'unpaid' }),
      'waiting-payment',
    )
    assert.equal(
      getShipmentAction({ status: 'shipped', paymentStatus: 'failed' }),
      'waiting-payment',
    )
    assert.equal(
      getShipmentAction({ status: 'pending', paymentStatus: 'refunded' }),
      'waiting-payment',
    )
  })

  it('hides actions for cancelled and refunded orders', () => {
    assert.equal(
      getShipmentAction({ status: 'cancelled', paymentStatus: 'unpaid' }),
      'unavailable',
    )
    assert.equal(
      getShipmentAction({ status: 'refunded', paymentStatus: 'refunded' }),
      'unavailable',
    )
  })

  it('defines empty-state copy for every filter', () => {
    for (const filter of SHIPMENT_FILTERS) {
      assert.ok(SHIPMENT_FILTER_EMPTY[filter].title.length > 0)
      assert.ok(SHIPMENT_FILTER_EMPTY[filter].text.length > 0)
    }
  })
})
