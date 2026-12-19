import Link from 'next/link'
import { Home, SearchX, ShoppingBag } from 'lucide-react'

import StatusScreen from '@/components/shared/StatusScreen'

export const metadata = { title: 'Page not found | Bechedaw.com' }

export default function NotFound() {
  return (
    <StatusScreen
      icon={SearchX}
      code="Error 404"
      title="Page not found"
      description="The page you are looking for may have been moved, deleted, or never existed."
      tone="secondary"
    >
      <Link href="/" className="btn-primary inline-flex items-center justify-center gap-2">
        <Home className="h-4 w-4" aria-hidden />
        Go to home
      </Link>
      <Link href="/browse-listings" className="btn-outline inline-flex items-center justify-center gap-2">
        <ShoppingBag className="h-4 w-4" aria-hidden />
        Browse listings
      </Link>
    </StatusScreen>
  )
}