import Link from 'next/link'
import { ChevronRight, Tag } from 'lucide-react'

export default function PageHeader() {
  return (
    <section className="relative overflow-hidden bg-[#0F1F2E]">
      <Tag
        aria-hidden
        className="pointer-events-none absolute -right-6 top-1/2 h-56 w-56 -translate-y-1/2 -rotate-12 text-[#167D76]/25 sm:right-10 sm:h-72 sm:w-72"
        strokeWidth={1}
      />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-sm text-slate-400">
            <li>
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="h-4 w-4" />
            </li>
            <li aria-current="page" className="font-medium text-[#FFA51F]">
              Browse Listings
            </li>
          </ol>
        </nav>
        <h1 className="mt-4 font-['Poppins'] text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Browse Listings
        </h1>
        <p className="mt-2 max-w-xl text-base text-slate-300">
          Find affordable pre-owned goods in your community
        </p>
      </div>
    </section>
  )
}