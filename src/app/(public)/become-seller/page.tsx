import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Store } from 'lucide-react'

import PageHero from '@/components/public/shared/PageHero'
import BecomeSellerView from '@/components/public/become-seller/BecomeSellerView'
import { auth } from '@/lib/auth'
import { toDashboardRole } from '@/lib/dashboard-role'

// Eligibility and seller status depend on the authenticated session.
export const instant = false

export const metadata: Metadata = {
  title: 'Become a Seller | Bechedaw.com',
  description:
    'Apply to become a verified Bechedaw seller and submit your business and verification details for admin review.',
}

export default async function BecomeSellerPage() {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session) {
    redirect('/login?callbackURL=%2Fbecome-seller')
  }

  const user = session.user as {
    name?: string
    role?: string
    sellerStatus?: string | null
    sellerSuspended?: boolean
    banned?: boolean
  }

  const role = toDashboardRole(user.role)
  if (!role) {
    redirect('/login')
  }

  if (role === 'admin') {
    redirect('/dashboard/admin')
  }

  if (
    role === 'seller' &&
    user.sellerStatus === 'approved' &&
    !user.sellerSuspended &&
    !user.banned
  ) {
    redirect('/dashboard/seller')
  }

  return (
    <>
      <PageHero
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Become a Seller' },
        ]}
        eyebrow="Sell on Bechedaw"
        icon={Store}
        title="Become a verified seller"
        subtitle="Apply once, get reviewed by an administrator, and then list your items for buyers across Bangladesh."
      />
      <section className="container-x py-10 sm:py-14 lg:py-16">
        <BecomeSellerView applicantName={user.name} />
      </section>
    </>
  )
}
