import { ChevronLeft, ChevronRight } from 'lucide-react'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const base =
    'flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40'
  const outline = 'border border-slate-200 bg-white text-[#0F1F2E] hover:border-[#167D76] hover:text-[#167D76]'

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className={`${base} gap-1 ${outline}`}>
        <ChevronLeft className="h-4 w-4" />
        Prev
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          aria-label={`Page ${p}`}
          className={`${base} ${p === page ? 'bg-[#167D76] text-white shadow-sm' : outline}`}
        >
          {p}
        </button>
      ))}

      <button type="button" onClick={() => onChange(page + 1)} disabled={page === totalPages} className={`${base} gap-1 ${outline}`}>
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}