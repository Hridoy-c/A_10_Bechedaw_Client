import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { safeInternalRedirect } from './auth-redirect.ts'

describe('safeInternalRedirect', () => {
  it('keeps same-site paths and query strings', () => {
    assert.equal(safeInternalRedirect('/become-seller'), '/become-seller')
    assert.equal(
      safeInternalRedirect('/dashboard/buyer/orders/abc?tab=details'),
      '/dashboard/buyer/orders/abc?tab=details',
    )
    assert.equal(safeInternalRedirect('  /terms  '), '/terms')
  })

  it('uses the first value when Next searchParams provides an array', () => {
    assert.equal(
      safeInternalRedirect(['/become-seller', '/dashboard']),
      '/become-seller',
    )
  })

  it('rejects external, protocol-relative and backslash redirects', () => {
    for (const value of [
      'https://evil.example',
      '//evil.example/path',
      '/\\evil.example',
      'javascript:alert(1)',
      'dashboard',
      '',
      null,
      undefined,
      42,
    ]) {
      assert.equal(safeInternalRedirect(value), '/')
    }
  })

  it('uses a caller-provided fallback', () => {
    assert.equal(safeInternalRedirect('https://evil.example', '/login'), '/login')
  })
})
