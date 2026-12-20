import { Skeleton } from '@/components/ui/skeleton'

import { SECTION } from './home-ui'

export default function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading home page">
      <div className={`${SECTION} grid gap-10 py-14 lg:grid-cols-12 lg:py-20`}>
        <div className="space-y-5 lg:col-span-6">
          <Skeleton className="h-8 w-64 rounded-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-4/5" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
        <Skeleton className="aspect-16/11 w-full rounded-3xl lg:col-span-6" />
      </div>

      <div className={`${SECTION} grid grid-cols-2 gap-4 pb-14 md:grid-cols-3 xl:grid-cols-6`}>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="aspect-4/5 rounded-2xl" />
        ))}
      </div>

      <div className={`${SECTION} grid gap-6 pb-20 sm:grid-cols-2 lg:grid-cols-4`}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-4/3 rounded-2xl" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-5 w-full" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  )
}