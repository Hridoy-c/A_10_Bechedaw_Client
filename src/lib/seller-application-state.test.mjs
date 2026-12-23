import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  getSellerApplicationScreen,
  isIncompletePendingSignup,
} from './seller-application-state.ts'

const applicant = {
  name: 'Rahim',
  email: 'rahim@example.com',
  phone: null,
  image: null,
}

function state(status, application = null) {
  return { status, application }
}

function application(id, sellerId, businessName = 'Rahim Electronics') {
  return {
    id,
    sellerId,
    applicant,
    businessName,
    businessDescription: null,
    nidNumber: null,
    address: null,
    nidOrDocument: [],
    documents: [],
    status: 'pending',
    rejectionReason: null,
    reviewedBy: null,
    reviewedAt: null,
    appliedAt: null,
    createdAt: null,
  }
}

describe('seller application screen state', () => {
  it('shows the form for new, rejected and missing states', () => {
    assert.equal(getSellerApplicationScreen(null), 'form')
    assert.equal(getSellerApplicationScreen(state('none')), 'form')
    assert.equal(
      getSellerApplicationScreen(state('rejected', application('a1', 'u1'))),
      'form',
    )
  })

  it('shows the pending state for a stored pending application', () => {
    const pending = state('pending', application('a1', 'u1'))
    assert.equal(isIncompletePendingSignup(pending), false)
    assert.equal(getSellerApplicationScreen(pending), 'pending')
  })

  it('shows the form when a pending seller signup has no application yet', () => {
    const incomplete = state('pending', application('u1', 'u1'))
    assert.equal(isIncompletePendingSignup(incomplete), true)
    assert.equal(getSellerApplicationScreen(incomplete), 'form')
  })

  it('routes approved users to the dashboard and blocks suspended or banned users', () => {
    assert.equal(getSellerApplicationScreen(state('approved')), 'approved')
    assert.equal(getSellerApplicationScreen(state('suspended')), 'blocked')
    assert.equal(getSellerApplicationScreen(state('banned')), 'blocked')
  })
})
