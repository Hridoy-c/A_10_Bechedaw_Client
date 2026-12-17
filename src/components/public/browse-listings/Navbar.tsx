'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, Search, X } from 'lucide-react'
import Logo from './logo'

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Browse Listings', href: '/browse-listings', active: true },
  { label: 'Categories', href: '#' },
  { label: 'About Us', href: '#' },
  { label: 'Contact', href: '#' },
]

type SearchProps = {
  query: string
  onQuery: (value: string) => void
}

function NavSearch({ query, onQuery, className = '' }: SearchProps & { className?: string }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">Search products</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Search products..."
        className="h-10 w-full rounded-full border border-slate-200 bg-[#F4F7F9] pl-9 pr-4 text-sm placeholder:text-slate-400 transition focus:border-[#167D76] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167D76]/25"
      />
    </label>
  )
}

export default function Navbar({ query, onQuery }: SearchProps) {
  const [open, setOpen] = useState(false)

  return (
    <header className="relative z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              aria-current={l.active ? 'page' : undefined}
              className={`relative flex h-16 items-center text-sm transition-colors ${
                l.active
                  ? 'font-semibold text-[#167D76] after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-[#FFA51F]'
                  : 'font-medium text-slate-600 hover:text-[#0F1F2E]'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <NavSearch query={query} onQuery={onQuery} className="hidden w-60 xl:block" />
          <button type="button" className="rounded-lg px-4 py-2 text-sm font-semibold text-[#0F1F2E] transition hover:bg-slate-100">
            Login
          </button>
          <button type="button" className="rounded-lg bg-[#167D76] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F635D] hover:shadow-md">
            Register
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-[#0F1F2E] transition hover:bg-slate-100 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <NavSearch query={query} onQuery={onQuery} className="mb-3" />
          <nav aria-label="Mobile" className="flex flex-col">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                aria-current={l.active ? 'page' : undefined}
                className={`rounded-lg px-3 py-2.5 text-sm ${
                  l.active ? 'bg-[#167D76]/10 font-semibold text-[#167D76]' : 'font-medium text-slate-600 hover:bg-slate-50'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" className="rounded-lg border border-slate-200 py-2.5 text-sm font-semibold">
              Login
            </button>
            <button type="button" className="rounded-lg bg-[#167D76] py-2.5 text-sm font-semibold text-white">
              Register
            </button>
          </div>
        </div>
      )}
    </header>
  )
}