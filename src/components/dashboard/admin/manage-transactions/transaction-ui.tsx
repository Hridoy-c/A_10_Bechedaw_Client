import { cn } from '@/lib/utils'
import type { PaymentStatus, Transaction } from '@/lib/api/transactions'

export const STATUS_META: Record<PaymentStatus, { label: string; badge: string; color: string }> = {
  paid: { label: 'Paid', badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200', color: '#059669' },
  pending: { label: 'Pending', badge: 'bg-amber-50 text-amber-800 ring-amber-200', color: '#d97706' },
  failed: { label: 'Failed', badge: 'bg-rose-50 text-rose-800 ring-rose-200', color: '#e11d48' },
  refunded: { label: 'Refunded', badge: 'bg-violet-50 text-violet-800 ring-violet-200', color: '#7c3aed' },
}

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1',
        meta.badge,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  )
}

export const formatDateTime = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(value))
    : '—'

export const formatMoney = (value: number) => `৳ ${value.toLocaleString('en-BD', { maximumFractionDigits: 2 })}`

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || '?'

/* ------------------------------- CSV export ------------------------------- */

function cell(value: unknown) {
  let text = value == null ? '' : String(value)
  if (/^[=+\-@]/.test(text)) text = `'${text}` // stop spreadsheet formula injection
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function downloadTransactionsCsv(rows: Transaction[]) {
  const header = [
    'Transaction ID', 'Order ID', 'Buyer', 'Buyer Email', 'Seller', 'Product', 'Amount', 'Currency',
    'Method', 'Status', 'Gateway Reference', 'Refund Amount', 'Refund ID', 'Date',
  ]
  const lines = rows.map((t) =>
    [
      t.transactionId, t.orderId, t.buyer.name, t.buyer.email, t.seller.name, t.productName, t.amount,
      t.currency.toUpperCase(), 'Stripe', STATUS_META[t.status].label, t.gateway.paymentIntentId,
      t.refund?.amount, t.refund?.refundId, t.createdAt,
    ]
      .map(cell)
      .join(','),
  )

  const blob = new Blob([`\uFEFF${[header.join(','), ...lines].join('\n')}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}