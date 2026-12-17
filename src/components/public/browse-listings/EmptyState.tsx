import { SearchX } from 'lucide-react'

export default function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#167D76]/10 text-[#167D76]">
        <SearchX className="h-9 w-9" strokeWidth={1.6} aria-hidden />
      </span>
      <h2 className="mt-5 font-['Poppins'] text-xl font-semibold text-[#0F1F2E]">No listings found</h2>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500">Try adjusting your filters</p>
      <button
        type="button"
        onClick={onClear}
        className="mt-6 rounded-lg bg-[#167D76] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F635D] hover:shadow-md"
      >
        Clear Filters
      </button>
    </div>
  )
}