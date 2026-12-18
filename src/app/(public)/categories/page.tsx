import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import CategoryGrid from '@/components/public/categories/CategoryGrid'
import Hero from '@/components/public/categories/Hero'
import { getCategories } from '@/lib/categories'

export const metadata = { title: 'Categories | Bechedaw.com' }

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <main className="min-h-screen bg-ink-50 text-ink-900">
      <Hero
        title="Explore Categories"
        subtitle="Find amazing pre-owned products across different categories."
      />
      <div className="container-x py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-ink-900">
              All categories
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Browse by what you need, or explore every available listing.
            </p>
          </div>
          <Link
            href="/browse-listings"
            className="btn-outline self-start"
          >
            Browse all listings
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <CategoryGrid categories={categories} />
      </div>
    </main>
  )
}
