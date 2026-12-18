'use client'

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface Props {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
  label?: string
}

// 1 … 4 5 6 … 12
function getPageItems(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b)

  const items: (number | string)[] = []
  pages.forEach((p, i) => {
    if (i > 0) {
      const gap = p - pages[i - 1]
      if (gap === 2) items.push(p - 1)
      else if (gap > 2) items.push(`ellipsis-${i}`)
    }
    items.push(p)
  })
  return items
}

export default function UsersPagination({ page, pageSize, total, onChange, label = 'users' }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
      <p className="text-sm text-slate-500">
        Showing <span className="font-medium text-[#0F1F2E]">{from}–{to}</span> of{' '}
        <span className="font-medium text-[#0F1F2E]">{total}</span> {label}
      </p>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(page - 1)}
            disabled={page === 1}
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </Button>

          {getPageItems(page, totalPages).map((item) =>
            typeof item === 'string' ? (
              <span key={item} className="px-1.5 text-sm text-slate-400" aria-hidden>
                …
              </span>
            ) : (
              <Button
                key={item}
                type="button"
                variant={item === page ? 'default' : 'outline'}
                size="sm"
                onClick={() => onChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={item === page ? 'min-w-8 bg-[#167D76] text-white hover:bg-[#0F635D]' : 'min-w-8'}
              >
                {item}
              </Button>
            ),
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(page + 1)}
            disabled={page === totalPages}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </nav>
      )}
    </div>
  )
}

