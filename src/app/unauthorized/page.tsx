import Link from 'next/link'
import { Home, LogIn, ShieldAlert } from 'lucide-react'

import StatusScreen from '@/components/shared/StatusScreen'

export const metadata = { title: 'Access denied | Bechedaw.com' }

export default function UnauthorizedPage() {
  return (
    <StatusScreen
      icon={ShieldAlert}
      code="Error 403"
      title="Access denied"
      description="You don't have permission to view this page. Sign in with the right account or head back to the homepage."
      tone="rose"
    >
      <Link href="/login" className="btn-primary inline-flex items-center justify-center gap-2">
        <LogIn className="h-4 w-4" aria-hidden />
        Sign in
      </Link>
      <Link href="/" className="btn-outline inline-flex items-center justify-center gap-2">
        <Home className="h-4 w-4" aria-hidden />
        Go to home
      </Link>
    </StatusScreen>
  )
}