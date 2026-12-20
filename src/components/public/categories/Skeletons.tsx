import { Skeleton } from "@/components/ui/skeleton";

export default function Skeletons() {
  return (
    <div role="status" aria-label="Loading categories">
      <div className="bg-gradient-to-br from-ink-900 via-ink-800 to-primary-900">
        <div className="container-x space-y-4 py-12 sm:py-16 lg:py-20">
          <Skeleton className="h-4 w-40 bg-white/10" />
          <Skeleton className="h-6 w-36 rounded-full bg-white/10" />
          <Skeleton className="h-10 w-72 bg-white/10 sm:h-12" />
          <Skeleton className="h-5 w-full max-w-md bg-white/10" />
        </div>
      </div>

      <div className="container-x py-10">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-11 w-full rounded-xl sm:max-w-md" />
          <Skeleton className="h-11 w-40 rounded-xl" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3] rounded-3xl" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}