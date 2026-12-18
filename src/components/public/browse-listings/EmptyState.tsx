import { SearchX } from 'lucide-react'

export default function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center shadow-sm">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-700">
        <SearchX className="h-9 w-9" strokeWidth={1.6} aria-hidden />
      </span>
      <h2 className="mt-5 font-heading text-xl font-semibold text-ink-900">No listings found</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-500">
        Try a different keyword, category, or price range to see more results.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      >
        Clear filters
      </button>
    </div>
  )
}
