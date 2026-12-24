import { Skeleton } from '@/components/ui/skeleton'


export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading page">
      <Skeleton className="h-10 w-64" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>

      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  )
}