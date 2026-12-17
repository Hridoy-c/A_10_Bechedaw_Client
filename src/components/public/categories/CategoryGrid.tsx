'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Search, Tag } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Category } from '@/lib/categories'


export const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'

function CategoryCard({ category: c }: { category: Category }) {
  return (
    <Link href={`/categories/${c.slug}`} className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#167D76]">
      <Card className="h-full gap-0 overflow-hidden rounded-2xl p-0 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none">
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#DDEFEE]">
          <Tag className="h-12 w-12 text-[#167D76]" aria-hidden />
          {c.image && (
            <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none" />
          )}
        </div>
        <CardContent className="flex flex-1 flex-col p-5">
          <h2 className="font-['Poppins'] text-lg font-semibold text-[#0F1F2E]">{c.name}</h2>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-500">{c.description}</p>
          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-500">
              {c.approvedCount != null && `${c.approvedCount} ${c.approvedCount === 1 ? 'product' : 'products'}`}
            </span>
            <span className="flex items-center gap-1 font-semibold text-[#167D76]">
              Explore category
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState('')
  const shown = categories.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))

  if (!categories.length) {
    return <p className="py-20 text-center text-slate-500">No categories yet. Please check back soon.</p>
  }

  return (
    <>
      <div className="relative mb-8 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <Input type="search" aria-label="Search categories" placeholder="Search categories" value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 bg-white pl-9" />
      </div>

      {shown.length ? (
        <div className={GRID}>
          {shown.map((c) => <CategoryCard key={c.id} category={c} />)}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-slate-500">No category matches “{query}”.</p>
          <Button variant="outline" className="mt-4" onClick={() => setQuery('')}>Clear search</Button>
        </div>
      )}
    </>
  )
}
