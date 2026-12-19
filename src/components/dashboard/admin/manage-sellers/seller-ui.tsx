import type { ReactNode } from 'react'
import { ExternalLinkIcon, FileTextIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

import { formatDate } from '../manage-users/user-ui'
import type { Seller, SellerDisplayStatus, SellerDocument } from './types'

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

const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`

export function DocumentList({ documents }: { documents: SellerDocument[] }) {
  if (!documents?.length) {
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
      {documents.map((document, index) => (
        <li
          key={`${document.name}-${index}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <FileTextIcon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#0F1F2E]">{document.name}</p>
              <p className="text-xs text-slate-500">
                {[document.format?.toUpperCase(), document.bytes ? formatBytes(document.bytes) : null]
                  .filter(Boolean)
                  .join(' · ') || 'Secure document'}
              </p>
            </div>
          </div>

          {document.downloadUrl ? (
            <a
              href={document.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#167D76] hover:bg-slate-50"
            >
              View
              <ExternalLinkIcon className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : (
            <Badge variant="secondary" className="shrink-0 text-xs">
              Secured
            </Badge>
          )}
        </li>
      ))}
    </ul>
  )
}
