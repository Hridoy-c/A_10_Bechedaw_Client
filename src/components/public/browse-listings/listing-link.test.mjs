import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { listingDetailsHref } from './listing-link.ts'

describe('listing card details navigation', () => {
  it('links to the matching public listing details route', () => {
    assert.equal(
      listingDetailsHref('507f1f77bcf86cd799439011'),
      '/browse-listings/507f1f77bcf86cd799439011',
    )
    assert.equal(listingDetailsHref(42), '/browse-listings/42')
  })

  it('encodes string ids safely for URLs', () => {
    assert.equal(
      listingDetailsHref('id/with spaces'),
      '/browse-listings/id%2Fwith%20spaces',
    )
  })
})
