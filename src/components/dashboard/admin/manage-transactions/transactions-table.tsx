'use client'

import { EyeIcon, ImageOffIcon, ReceiptTextIcon, SearchXIcon } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Transaction } from '@/lib/api/transactions'

import { formatDateTime, formatMoney, initials, StatusBadge } from './transaction-ui'

const colOrder = 'hidden lg:table-cell'
const colSeller = 'hidden xl:table-cell'
const colMethod = 'hidden xl:table-cell'
const colDate = 'hidden lg:table-cell'

export function TransactionsEmptyState({ filtered, onReset }: { filtered: boolean; onReset: () => void }) {
  const Icon = filtered ? SearchXIcon : ReceiptTextIcon
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h3 className="mt-4 text-base font-semibold text-ink-900">
        {filtered ? 'No transactions match your filters' : 'No transactions yet'}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-ink-500">
        {filtered
          ? 'Try a different search or reset the filters.'
          : 'Payments appear here as soon as buyers start checking out.'}
      </p>
      {filtered && (
        <Button type="button" variant="outline" onClick={onReset} className="mt-5">
          Reset filters
        </Button>
      )}
    </div>
  )
}

function Thumb({ src }: { src: string | null }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-50 ring-1 ring-ink-100">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <ImageOffIcon className="h-4 w-4 text-ink-300" aria-hidden />
      )}
    </span>
  )
}

function Buyer({ transaction }: { transaction: Transaction }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar className="h-8 w-8">
        {transaction.buyer.image && <AvatarImage src={transaction.buyer.image} alt={transaction.buyer.name} />}
        <AvatarFallback className="bg-primary-50 text-xs font-semibold text-primary-800">
          {initials(transaction.buyer.name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate font-medium text-ink-900">{transaction.buyer.name}</span>
    </div>
  )
}

type Props = { transactions: Transaction[]; loading: boolean; onView: (transaction: Transaction) => void }

export default function TransactionsTable({ transactions, loading, onView }: Props) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-ink-50/70 hover:bg-ink-50/70">
              <TableHead className="pl-4">Transaction</TableHead>
              <TableHead className={colOrder}>Order</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead className={colSeller}>Seller</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className={colMethod}>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className={colDate}>Date</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 8 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell className="pl-4"><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className={colOrder}><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </TableCell>
                    <TableCell className={colSeller}><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell className={colMethod}><Skeleton className="h-4 w-14" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                    <TableCell className={colDate}><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell className="pr-4"><Skeleton className="ml-auto h-8 w-24" /></TableCell>
                  </TableRow>
                ))
              : transactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="pl-4 font-mono text-xs font-semibold text-ink-900">{t.transactionId}</TableCell>
                    <TableCell className={`font-mono text-xs text-ink-600 ${colOrder}`}>{t.orderNumber}</TableCell>
                    <TableCell className="max-w-[170px]"><Buyer transaction={t} /></TableCell>
                    <TableCell className={`max-w-[150px] truncate text-ink-700 ${colSeller}`}>{t.seller.name}</TableCell>
                    <TableCell className="max-w-[210px]">
                      <div className="flex items-center gap-2.5">
                        <Thumb src={t.productImage} />
                        <span className="truncate text-ink-800">{t.productName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-bold tabular-nums text-ink-900">{formatMoney(t.amount)}</TableCell>
                    <TableCell className={`text-ink-600 ${colMethod}`}>Stripe</TableCell>
                    <TableCell><StatusBadge status={t.status} /></TableCell>
                    <TableCell className={`text-xs text-ink-500 ${colDate}`}>{formatDateTime(t.createdAt)}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <Button type="button" variant="outline" size="sm" onClick={() => onView(t)} className="h-8 rounded-lg">
                        <EyeIcon className="h-3.5 w-3.5" aria-hidden />
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-ink-100 md:hidden">
        {loading
          ? Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="space-y-3 p-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-8 w-28" />
              </li>
            ))
          : transactions.map((t) => (
              <li key={t.id} className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-ink-900">{t.transactionId}</span>
                  <StatusBadge status={t.status} />
                </div>
                <div className="flex items-center gap-3">
                  <Thumb src={t.productImage} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900">{t.productName}</p>
                    <p className="truncate text-xs text-ink-500">{t.buyer.name} → {t.seller.name}</p>
                  </div>
                  <span className="font-bold tabular-nums text-ink-900">{formatMoney(t.amount)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-ink-500">{formatDateTime(t.createdAt)}</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => onView(t)} className="h-8 rounded-lg">
                    <EyeIcon className="h-3.5 w-3.5" aria-hidden />
                    View Details
                  </Button>
                </div>
              </li>
            ))}
      </ul>
    </>
  )
}