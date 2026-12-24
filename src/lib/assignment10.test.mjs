import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import { NEWSLETTER_NOTICE, isValidNewsletterEmail, newsletterFeedback } from './newsletter.ts'

const src = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, src), 'utf8')

describe('Assignment 10 admin dashboard and authorization', () => {
  it('uses the real admin overview endpoint and admin-only route guards', () => {
    const adminOverview = read('components/dashboard/overview/admin-overview.tsx')
    const overviewApi = read('lib/api/overview.ts')
    const adminPage = read('app/(dashboard)/dashboard/admin/page.tsx')
    const profilePage = read('app/(dashboard)/dashboard/admin/profile/page.tsx')

    assert.match(adminOverview, /getAdminOverview/)
    assert.match(adminOverview, /useOverview\(getAdminOverview\)/)
    assert.doesNotMatch(adminOverview, /getBuyerOverview/)
    assert.match(adminOverview, /PopularCategoriesPanel/)
    assert.match(adminOverview, /RecentOrdersTable/)
    assert.match(overviewApi, /export const getAdminOverview = \(\) => request<AdminOverview>\('\/overview'\)/)
    assert.match(adminPage, /requireDashboardRole\('admin'\)/)
    assert.match(profilePage, /requireDashboardRole\('admin'\)/)
    assert.match(profilePage, /await requireDashboardRole\('admin'\)/)
  })
})

describe('Assignment 10 notifications UI', () => {
  it('provides an owner-scoped authenticated API client', () => {
    const api = read('lib/api/notifications.ts')
    assert.match(api, /requestApp<NotificationListResponse>\(`\/notifications/)
    assert.match(api, /\/notifications\/unread-count/)
    assert.match(api, /method: 'PATCH'/)
    assert.match(api, /\/notifications\/read-all/)
  })

  it('renders a notification center with badge, links and all UI states', () => {
    const center = read('components/dashboard/notification-center.tsx')
    const header = read('components/dashboard/dashboard-header.tsx')

    assert.match(center, /getNotifications\(\{ limit: 20 \}\)/)
    assert.match(center, /getUnreadNotificationCount\(\)/)
    assert.match(center, /markNotificationRead\(notification\.id\)/)
    assert.match(center, /markAllNotificationsRead\(\)/)
    assert.match(center, /Loading notifications/)
    assert.match(center, /Couldn(?:&apos;|')t load notifications/)
    assert.match(center, /You(?:&apos;|')re all caught up/)
    assert.match(center, /<Link\s+href=\{notification\.href\}/)
    assert.match(center, /aria-label=/)
    assert.match(header, /NotificationCenter/)
  })
})

describe('Assignment 10 listing rejection reason UI', () => {
  it('requires an admin rejection reason and shows it in details', () => {
    const api = read('lib/api/admin-marketplace.ts')
    const admin = read('components/dashboard/admin/manage-listings/manage-listings.tsx')

    assert.match(api, /rejectionReason: string \| null/)
    assert.match(api, /rejectionReason\?: string \| null/)
    assert.match(admin, /rejectReason/)
    assert.match(admin, /openRejectDialog\(listing\)/)
    assert.match(admin, /at least 3 characters/)
    assert.match(admin, /at most 500 characters/)
    assert.match(admin, /rejectionReason: reason/)
    assert.match(admin, /details\.rejectionReason/)
    assert.match(admin, /admin-reject-reason/)
    assert.doesNotMatch(admin, /changeStatus\(listing, 'rejected'\)/)
  })

  it('shows the persisted rejection reason to the seller and on edit', () => {
    const types = read('lib/api/listings.ts')
    const dialog = read('components/dashboard/seller/manage-listings/listing-details-dialog.tsx')
    const form = read('components/dashboard/seller/listing-form/listing-form.tsx')

    assert.match(types, /rejectionReason: string \| null/)
    assert.match(dialog, /listing\.rejectionReason/)
    assert.match(form, /setRejectionReason\(listing\.rejectionReason \?\? null\)/)
    assert.match(form, /Admin reason:/)
  })
})

describe('Assignment 10 buyer payment history and receipt', () => {
  it('adds a guarded buyer payment route and navigation link', () => {
    const page = read('app/(dashboard)/dashboard/buyer/payments/page.tsx')
    const sidebar = read('components/dashboard/dashboard-sidebar.tsx')

    assert.match(page, /requireDashboardRole\('buyer'\)/)
    assert.match(page, /export const instant = false/)
    assert.match(sidebar, /href: "\/dashboard\/buyer\/payments"/)
    assert.match(sidebar, /Payment History/)
  })

  it('uses paid-only backend endpoints and never claims a downloadable PDF', () => {
    const api = read('lib/api/payments.ts')
    const receipt = read('components/dashboard/buyer/payments/receipt-dialog.tsx')
    const list = read('components/dashboard/buyer/payments/buyer-payments-page.tsx')

    assert.match(api, /`\/payments\/my\?page=\$\{page\}`/)
    assert.match(api, /`\/payments\/my\/\$\{encodeURIComponent\(orderId\)\}\/receipt`/)
    assert.match(receipt, /getPaymentReceipt\(orderId\)/)
    assert.match(receipt, /receipt\.notice/)
    assert.match(receipt, /Open Stripe hosted receipt/)
    assert.match(receipt, /Loading receipt/)
    assert.match(receipt, /Receipt unavailable/)
    assert.match(receipt, /Try again/)
    assert.doesNotMatch(receipt, /downloadable PDF receipt'|Download PDF/i)
    assert.match(list, /getMyPayments\(page\)/)
    assert.match(list, /Couldn(?:&apos;|')t load payment history/)
    assert.match(list, /No payments yet/)
  })
})

describe('Assignment 10 homepage testimonials and newsletter', () => {
  it('renders real testimonials only and omits the section when empty', () => {
    const section = read('components/public/home/TestimonialsSection.tsx')
    const page = read('app/(public)/page.tsx')
    const homeApi = read('lib/api/home.ts')

    assert.match(section, /if \(testimonials\.length === 0\) return null/)
    assert.match(section, /testimonials\.map/)
    assert.doesNotMatch(section, /testimonial.*(hardcoded|fake|placeholder sample)/i)
    assert.match(page, /<TestimonialsSection testimonials=\{data\.testimonials \?\? \[\]\} \/>/)
    assert.match(homeApi, /testimonials: HomeTestimonial\[\]/)
    assert.match(homeApi, /testimonials: \[\]/)
  })

  it('validates newsletter emails and honestly does not claim storage or delivery', () => {
    assert.equal(isValidNewsletterEmail('buyer@example.com'), true)
    assert.equal(isValidNewsletterEmail('  buyer@example.com  '), true)
    assert.equal(isValidNewsletterEmail(''), false)
    assert.equal(isValidNewsletterEmail('not-an-email'), false)
    assert.equal(isValidNewsletterEmail('buyer@example'), false)
    assert.equal(isValidNewsletterEmail('buyer name@example.com'), false)
    assert.equal(isValidNewsletterEmail(`${'a'.repeat(250)}@example.com`), false)

    assert.equal(newsletterFeedback('').ok, false)
    assert.equal(newsletterFeedback('bad').ok, false)
    const success = newsletterFeedback('buyer@example.com')
    assert.equal(success.ok, true)
    assert.match(success.message, /not connected|nothing was stored or sent/i)
    assert.doesNotMatch(success.message, /we'll send|subscribed successfully|added to our list/i)
    assert.match(NEWSLETTER_NOTICE, /nothing was stored or sent/i)

    const footer = read('components/shared/Footer.tsx')
    const form = read('components/shared/newsletter-form.tsx')
    assert.match(footer, /<NewsletterForm \/>/)
    assert.match(form, /<label htmlFor="newsletter-email"/)
    assert.match(form, /aria-invalid/)
    assert.match(form, /role=\{feedback\.ok \? 'status' : 'alert'\}/)
    assert.match(form, /newsletterFeedback\(email\)/)
  })
})
