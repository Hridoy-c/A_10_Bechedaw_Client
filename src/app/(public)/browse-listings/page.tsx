import { Suspense } from 'react'

import BrowseListingsView from '@/components/public/browse-listings/BrowseListingsView'

export const metadata = { title: 'Browse Listings | Bechedaw.com' }

export default function BrowseListingsPage() {
  return (
    <Suspense fallback={null}>
      <BrowseListingsView />
    </Suspense>
  )
}