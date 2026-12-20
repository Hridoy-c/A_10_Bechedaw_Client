import { headers } from 'next/headers'

import { auth } from '@/lib/auth'

import AdminOverview from './overview/admin-overview'
import BuyerOverview from './overview/buyer-overview'
import SellerOverview from './overview/seller-overview'
import { firstName } from './overview/overview-utils'

export default async function DashboardOverview({
  role,
}: {
  role: 'admin' | 'seller' | 'buyer'
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user

  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const name = firstName(user?.name)

  if (role === 'admin') return <AdminOverview name={name} dateLabel={dateLabel} />
  if (role === 'seller') return <SellerOverview name={name} dateLabel={dateLabel} />
  return <BuyerOverview name={name} dateLabel={dateLabel} />
}