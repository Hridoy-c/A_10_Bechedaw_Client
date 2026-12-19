import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'

import CanceledNotice from '@/components/public/checkout/canceled-notice'
import CheckoutView from '@/components/public/checkout/checkout-view'
import { auth } from '@/lib/auth'
import { getListingDetail } from '@/lib/data/listing-details'

export const metadata: Metadata = {
  title: 'Checkout | Bechedaw.com',
  description: 'Confirm your delivery details and complete your purchase.',
}

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ canceled?: string }>
}) {
  const { id } = await params
  const { canceled } = await searchParams

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect('/login')

  const user = session.user as {
    id: string
    name?: string
    email?: string
    role?: string
    banned?: boolean
  }
  if (user.role === 'admin' || user.banned) redirect('/unauthorized')

  const result = await getListingDetail(id)
  if (!result) notFound()

  return (
    <>
      {canceled === 'true' && <CanceledNotice />}
      <CheckoutView
        listing={result.listing}
        buyer={{ id: user.id, name: user.name ?? '', email: user.email ?? '' }}
      />
    </>
  )
}