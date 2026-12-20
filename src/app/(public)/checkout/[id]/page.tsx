import { Suspense } from 'react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'

import CanceledNotice from '@/components/public/checkout/canceled-notice'
import CheckoutView from '@/components/public/checkout/checkout-view'
import { auth } from '@/lib/auth'
import { getListingDetail } from '@/lib/data/listing-details'

export const metadata: Metadata = {
  title: 'Checkout | Bechedaw.com',
  description: 'Confirm your delivery details and complete your purchase.',
}

async function CheckoutContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ canceled?: string }>
}) {
  await connection()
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

export default function CheckoutPage(props: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ canceled?: string }>
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-ink-50/60" />}>
      <CheckoutContent {...props} />
    </Suspense>
  )
}
