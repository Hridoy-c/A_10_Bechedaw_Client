import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  MAX_SELLER_DOCUMENT_BYTES,
  SELLER_DOCUMENT_TYPES,
  isValidSellerDocument,
  validateSellerApplicationForm,
} from './seller-application-form.ts'

const validValues = {
  phone: '+8801712345678',
  businessName: 'Rahim Electronics',
  businessDescription: 'We sell tested pre-owned phones and accessories.',
  businessAddress: 'Dhanmondi, Dhaka',
  nidNumber: '',
  document: 'data:application/pdf;base64,abc',
  documentName: 'nid.pdf',
  termsAccepted: true,
}

describe('validateSellerApplicationForm', () => {
  it('accepts valid application values without an optional NID number', () => {
    assert.deepEqual(validateSellerApplicationForm(validValues), {})
  })

  it('reports every required field on an empty form', () => {
    const errors = validateSellerApplicationForm({
      phone: '',
      businessName: '',
      businessDescription: '',
      businessAddress: '',
      nidNumber: '',
      document: null,
      documentName: '',
      termsAccepted: false,
    })

    assert.ok(errors.phone)
    assert.ok(errors.businessName)
    assert.ok(errors.businessDescription)
    assert.ok(errors.businessAddress)
    assert.ok(errors.document)
    assert.ok(errors.termsAccepted)
    assert.equal(errors.nidNumber, undefined)
  })

  it('enforces the backend length limits after trimming', () => {
    const errors = validateSellerApplicationForm({
      ...validValues,
      businessName: '  a  ',
      businessDescription: 'too short',
      businessAddress: 'abcd',
      phone: '1234',
      nidNumber: '1'.repeat(51),
    })

    assert.ok(errors.businessName)
    assert.ok(errors.businessDescription)
    assert.ok(errors.businessAddress)
    assert.ok(errors.phone)
    assert.ok(errors.nidNumber)

    assert.deepEqual(
      validateSellerApplicationForm({
        ...validValues,
        businessName: 'AB',
        businessDescription: '1234567890',
        businessAddress: '12345',
        phone: '12345',
        nidNumber: '1'.repeat(50),
      }),
      {},
    )
  })

  it('requires a verification document and accepted terms', () => {
    const errors = validateSellerApplicationForm({
      ...validValues,
      document: '',
      termsAccepted: false,
    })

    assert.ok(errors.document)
    assert.ok(errors.termsAccepted)
  })
})

describe('isValidSellerDocument', () => {
  it('accepts supported document types up to 5MB', () => {
    for (const type of SELLER_DOCUMENT_TYPES) {
      assert.equal(isValidSellerDocument({ type, size: 1024 }), true)
    }
    assert.equal(
      isValidSellerDocument({ type: 'image/png', size: MAX_SELLER_DOCUMENT_BYTES }),
      true,
    )
  })

  it('rejects unsupported types, empty files and oversized files', () => {
    assert.equal(isValidSellerDocument({ type: 'text/plain', size: 1024 }), false)
    assert.equal(isValidSellerDocument({ type: 'application/pdf', size: 0 }), false)
    assert.equal(
      isValidSellerDocument({
        type: 'application/pdf',
        size: MAX_SELLER_DOCUMENT_BYTES + 1,
      }),
      false,
    )
  })
})
