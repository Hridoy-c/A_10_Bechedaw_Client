import type { ReviewDistribution } from '@/lib/api/reviews'
import { Star } from 'lucide-react'

export function RatingDistribution({
  distribution,
  total,
}: {
  distribution: ReviewDistribution
  total: number
}) {
  return (
    <ul className="space-y-2" aria-label="Rating breakdown">
      {([5, 4, 3, 2, 1] as const).map((star) => {
        const count = distribution[star] ?? 0
        const percent = total > 0 ? Math.round((count / total) * 100) : 0
        return (
          <li key={star} className="flex items-center gap-2.5 text-xs text-ink-700">
            <span className="inline-flex w-6 items-center gap-0.5 font-semibold tabular-nums">
              {star}
              <Star className="h-3 w-3 fill-secondary-400 text-secondary-400" aria-hidden />
            </span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink-200/70">
              <span className="block h-full rounded-full bg-secondary-400" style={{ width: `${percent}%` }} />
            </span>
            <span className="w-7 text-right tabular-nums text-ink-500">{count}</span>
          </li>
        )
      })}
    </ul>
  )
}
