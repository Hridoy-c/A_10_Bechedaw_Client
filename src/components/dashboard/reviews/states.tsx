import { ChevronLeft, ChevronRight, CircleAlertIcon, MessageSquareText } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export function ReviewsLoading() {
  return (
    <div className="space-y-4" role="status" aria-live="polite">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="rounded-2xl border border-ink-100 bg-white p-5">
          <div className="flex items-start gap-4">
            <Skeleton className="h-16 w-16 rounded-xl" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>
      ))}
      <span className="sr-only">Loading reviews...</span>
    </div>
  )
}

export function ReviewsError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
      <CircleAlertIcon className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
      <h2 className="mt-3 text-lg font-semibold text-ink-900">Couldn&apos;t load reviews</h2>
      <p className="mt-1 text-sm text-ink-500">{message}</p>
      <Button type="button" onClick={onRetry} className="mt-5">
        Try again
      </Button>
    </div>
  )
}

export function ReviewsEmpty({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <MessageSquareText className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="mt-4 font-heading text-xl font-semibold text-ink-900">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>
    </div>
  )
}

export function ReviewsPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Reviews pagination" className="flex items-center justify-between border-t border-ink-100 pt-4">
      <p className="text-xs text-ink-500">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="h-9 rounded-lg"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="h-9 rounded-lg"
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
