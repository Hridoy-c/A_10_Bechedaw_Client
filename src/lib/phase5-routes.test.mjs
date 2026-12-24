import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const src = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, src), 'utf8')
const exists = (path) => existsSync(new URL(path, src))

describe('Phase 5 routes and authorization guards', () => {
  it('protects the seller application route for authenticated eligible accounts', () => {
    const page = read('app/(public)/become-seller/page.tsx')
    assert.match(page, /redirect\('\/login\?callbackURL=%2Fbecome-seller'\)/)
    assert.match(page, /role === 'admin'/)
    assert.match(page, /redirect\('\/dashboard\/admin'\)/)
    assert.match(
      page,
      /role === 'seller' &&\s*user\.sellerStatus === 'approved' &&\s*!user\.sellerSuspended &&\s*!user\.banned/,
    )
    assert.match(page, /redirect\('\/dashboard\/seller'\)/)
  })

  it('renders the correct seller application state and submits through the protected API', () => {
    const view = read('components/public/become-seller/BecomeSellerView.tsx')
    const form = read('components/public/become-seller/seller-application-form.tsx')
    assert.match(view, /getSellerApplicationScreen\(state\)/)
    assert.match(view, /getMySellerApplication\(\)/)
    assert.match(view, /application-status/)
    assert.match(view, /href="\/terms"/)
    assert.match(form, /submitSellerApplication\(payload\)/)
    assert.match(form, /termsAccepted: true/)
    assert.match(form, /isValidSellerDocument\(file\)/)
    assert.match(form, /href="\/terms"/)
  })

  it('guards buyer order details and enforces buyer-only actions in the UI', () => {
    const route = read('app/(dashboard)/dashboard/buyer/orders/[id]/page.tsx')
    const component = read(
      'components/dashboard/buyer/orders/buyer-order-details-page.tsx',
    )
    const list = read('components/dashboard/buyer/orders/buyer-orders-page.tsx')

    assert.match(route, /requireDashboardRole\('buyer'\)/)
    assert.match(route, /export const instant = false/)
    assert.match(component, /getMyOrder\(orderId\)/)
    assert.match(component, /confirmDelivery\(order\.id\)/)
    assert.match(
      component,
      /order\.status === 'shipped' &&\s*order\.paymentStatus === 'paid'/,
    )
    assert.match(component, /ReviewModal/)
    assert.match(component, /Confirm delivery/)
    assert.match(component, /\/dashboard\/buyer\/orders/)
    assert.match(component, /order\.paymentStatus === 'paid' &&[\s\S]*?View payment receipt/)
    assert.match(component, /ReceiptDialog/)
    assert.doesNotMatch(component, /downloadable PDF|Download PDF/i)
    assert.match(list, /href=\{`\/dashboard\/buyer\/orders\/\$\{order\.id\}`\}/)
    assert.match(list, /Order details/)
  })

  it('guards seller sales and pending shipments with approval and ownership-aware APIs', () => {
    const shipmentsRoute = read(
      'app/(dashboard)/dashboard/seller/pending-shipments/page.tsx',
    )
    const salesRoute = read('app/(dashboard)/dashboard/seller/sales/page.tsx')
    const shipments = read(
      'components/dashboard/seller/shipments/seller-pending-shipments-page.tsx',
    )
    const sidebar = read('components/dashboard/dashboard-sidebar.tsx')

    assert.match(shipmentsRoute, /requireApprovedSeller\(\)/)
    assert.match(shipmentsRoute, /export const instant = false/)
    assert.match(salesRoute, /requireApprovedSeller\(\)/)
    assert.match(shipments, /getMySales\(page, filter\)/)
    assert.match(shipments, /getSellerOverview\(\)/)
    assert.match(shipments, /confirmSale\(order\.id\)/)
    assert.match(shipments, /shipSale\(order\.id\)/)
    assert.match(shipments, /SHIPMENT_FILTERS/)
    assert.match(shipments, /getShipmentAction/)
    assert.match(shipments, /SHIPMENT_FILTER_EMPTY/)
    assert.match(shipments, /<Dialog/)
    assert.match(shipments, /DialogDescription/)
    assert.match(sidebar, /href: "\/dashboard\/seller\/pending-shipments"/)
    assert.match(sidebar, /label: "Pending Shipments"/)
    assert.match(sidebar, /href: "\/become-seller"/)
    assert.doesNotMatch(sidebar, /href: "\/register"/)
  })

  it('keeps buyer, seller and public navigation on implemented routes', () => {
    const footer = read('components/shared/Footer.tsx')
    const login = read('app/(auth)/login/page.tsx')
    for (const path of [
      'components/public/home/Home.tsx',
      'components/public/home/SellerBannerSection.tsx',
      'components/public/home/TrustedSellersSection.tsx',
      'components/public/home/FeaturedListingsSection.tsx',
      'components/public/home/HeroVisualShowcase.tsx',
      'components/dashboard/seller/seller-application-status.tsx',
    ]) {
      assert.match(read(path), /\/become-seller/)
    }

    assert.match(footer, /href: "\/terms"/)
    assert.match(footer, /href: "\/about"/)
    assert.match(footer, /href: "\/contact"/)
    assert.match(footer, /href: "\/become-seller"/)
    assert.match(footer, /Bechedaw/)
    assert.match(login, /safeInternalRedirect\(params\.callbackURL\)/)
    assert.match(login, /<LoginForm providers=\{providers\} callbackURL=\{callbackURL\} \/>/)
  })

  it('renders the terms page from the shared public layout', () => {
    const route = read('app/(public)/terms/page.tsx')
    const view = read('components/public/terms/TermsView.tsx')
    assert.match(route, /TermsView/)
    assert.match(route, /Terms & Conditions \| Bechedaw\.com/)
    assert.match(view, /TERMS_SECTIONS/)
    assert.match(view, /PageHero/)
    assert.match(view, /headingId="terms-heading"/)
    assert.match(view, /contact/)
  })
})

describe('Phase 5 legacy cleanup', () => {
  it('removes obsolete checkout, webhook and seller page files', () => {
    assert.equal(exists('app/api/checkout_sessions/route.ts'), false)
    assert.equal(exists('app/api/stripe/webhook/router.ts'), false)
    assert.equal(
      exists('components/dashboard/seller/orders/seller-sales-page.tsx'),
      false,
    )
  })

  it('keeps the active admin action and drops the dead seller action', () => {
    const actions = read('lib/actions/orders.ts')
    assert.match(actions, /export function markAdminOrderDelivered/)
    assert.doesNotMatch(actions, /markSaleDelivered/)
    assert.doesNotMatch(actions, /\/orders\/sales\//)
  })
})
