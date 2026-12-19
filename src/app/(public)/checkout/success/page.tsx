import { Suspense } from 'react'

import SuccessView from '@/components/public/checkout/success-view'

export const metadata = { title: 'Payment status | Bechedaw.com' }

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessView />
    </Suspense>
  )
}