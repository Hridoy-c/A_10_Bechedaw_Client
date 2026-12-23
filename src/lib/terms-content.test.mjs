import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { TERMS_LAST_UPDATED, TERMS_SECTIONS } from './data/terms-content.ts'

describe('terms content', () => {
  it('covers every required topic in a stable order', () => {
    assert.deepEqual(
      TERMS_SECTIONS.map((section) => section.id),
      [
        'account-registration',
        'buyer-and-seller-responsibilities',
        'listing-moderation',
        'product-condition-and-accuracy',
        'payments-and-refunds',
        'orders-and-delivery',
        'reviews-and-prohibited-behaviour',
        'account-suspension-and-enforcement',
        'privacy-and-security',
        'contact-us',
      ],
    )
    assert.match(TERMS_LAST_UPDATED, /\d{4}/)
    for (const section of TERMS_SECTIONS) {
      assert.ok(section.title.length > 0)
      assert.ok(section.paragraphs.length > 0)
      assert.equal(new Set(section.id).size > 0, true)
    }
  })

  it('matches the implemented platform rules instead of invented policies', () => {
    const text = TERMS_SECTIONS.flatMap((section) => [
      section.title,
      ...section.paragraphs,
      ...(section.bullets ?? []),
    ]).join(' ')

    assert.match(text, /Stripe/)
    assert.match(text, /does not store your card details/)
    assert.match(text, /first successful payment is kept/)
    assert.match(text, /confirm delivery once the order is shipped and paid/i)
    assert.match(text, /verification document/i)
    assert.match(text, /pending/i)
    assert.match(text, /suspended/i)
    assert.match(text, /one review per order/)
    assert.doesNotMatch(text, /GDPR|ISO 27001|PCI[- ]DSS certified/i)
  })
})
