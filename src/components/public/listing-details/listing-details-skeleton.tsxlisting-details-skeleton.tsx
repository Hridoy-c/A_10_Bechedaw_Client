import { Skeleton } from '@/components/ui/skeleton'

export default function ListingDetailsSkeleton() {
  return (
    <main
      className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      role="status"
      aria-live="polite"
    >
      <Skeleton className="h-4 w-72" />

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-ink-100 bg-white p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
      <Skeleton className="h-64 rounded-2xl" />
      <span className="sr-only">Loading listing...</span>
    </main>
  )
}