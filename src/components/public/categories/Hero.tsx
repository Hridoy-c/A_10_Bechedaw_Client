import Link from 'next/link'
import { ChevronRight, LayoutGrid, Sparkles } from 'lucide-react'

export default function Hero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-ink-800 to-primary-900">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-secondary-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-primary-400/10 blur-3xl"
      />

      <div className="container-x relative py-12 sm:py-16">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-sm text-ink-300">
            <li>
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="h-4 w-4" />
            </li>
            <li aria-current="page" className="font-medium text-secondary-300">
              Categories
            </li>
          </ol>
        </nav>

        <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-primary-300/30 bg-primary-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-100">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          Curated collections
        </span>

        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        {subtitle && <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-200">{subtitle}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <div className="h-1 w-16 rounded-full bg-secondary-400" />
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-300">
            <LayoutGrid className="h-4 w-4" aria-hidden />
            Something for every room, hobby, and budget
          </span>
        </div>
      </div>
    </section>
  )
}
