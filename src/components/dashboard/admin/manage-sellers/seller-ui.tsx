import type { ReactNode } from 'react'
import { ExternalLinkIcon, FileTextIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import { formatDate } from '../manage-users/user-ui'
import type { Seller, SellerDisplayStatus } from './types'

const statusStyles: Record<SellerDisplayStatus, { badge: string; dot: string }> = {
  pending: { badge: 'border-amber-200 bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  approved: { badge: 'border-emerald-200 bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { badge: 'border-rose-200 bg-rose-50 text-rose-700', dot: 'bg-rose-500' },
  suspended: { badge: 'border-orange-200 bg-orange-50 text-orange-700', dot: 'bg-orange-500' },
  banned: { badge: 'border-slate-800 bg-slate-800 text-white', dot: 'bg-rose-400' },
}

export function SellerStatusBadge({ status }: { status: SellerDisplayStatus }) {
  const style = statusStyles[status]
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium capitalize', style.badge)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />
      {status}
    </Badge>
  )
}

export function Detail({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm text-[#0F1F2E]">{children}</dd>
    </div>
  )
}

const dash = (value: string | null) => (value?.trim() ? value : '—')

/** Profile + business details, shared by the details and review dialogs. */
export function SellerInfo({ seller }: { seller: Seller }) {
  return (
    <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
      <Detail label="Full name">{seller.name}</Detail>
      <Detail label="Email">{seller.email}</Detail>
      <Detail label="Phone number">{dash(seller.phone)}</Detail>
      <Detail label="Address">{dash(seller.address)}</Detail>
      <Detail label="Business name">{dash(seller.businessName)}</Detail>
      <Detail label="NID / verification number">{dash(seller.nidNumber)}</Detail>
      <Detail label="Business description" className="sm:col-span-2">
        {dash(seller.businessDescription)}
      </Detail>
      <Detail label="Application date">{formatDate(seller.appliedAt)}</Detail>
      <Detail label="Seller status">
        <SellerStatusBadge status={seller.status} />
      </Detail>
      {seller.rejectionReason && (
        <Detail label="Rejection reason" className="sm:col-span-2">
          {seller.rejectionReason}
        </Detail>
      )}
    </dl>
  )
}

const isHttpUrl = (url: string) => /^https?:\/\//i.test(url)
const isImageUrl = (url: string) => /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(url)

export function DocumentList({ documents }: { documents: string[] }) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 py-6 text-center">
        <FileTextIcon className="h-6 w-6 text-slate-400" aria-hidden />
        <p className="mt-2 text-sm font-medium text-[#0F1F2E]">No documents uploaded</p>
        <p className="text-sm text-slate-500">This seller hasn&apos;t attached a verification document.</p>
      </div>
    )
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {documents.map((url, i) => {
        const label = `Document ${i + 1}`
        if (!isHttpUrl(url)) {
          return (
            <li key={`${url}-${i}`} className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-500">
              {label}: unsupported link
            </li>
          )
        }
        return (
          <li key={`${url}-${i}`} className="overflow-hidden rounded-xl border border-slate-200">
            {isImageUrl(url) && (
              <a href={url} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={label} className="h-40 w-full bg-slate-50 object-cover" />
              </a>
            )}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-[#167D76] hover:bg-slate-50"
            >
              {label}
              <ExternalLinkIcon className="h-4 w-4" aria-hidden />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
