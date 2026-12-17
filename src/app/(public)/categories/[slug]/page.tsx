import Link from 'next/link'
import { notFound } from 'next/navigation'
import ListingCard from '@/components/public/browse-listings/ListingCard'
import Hero from '@/components/public/categories/Hero'
import { getApprovedListings, getCategory } from '@/lib/categories'

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [category, listings] = await Promise.all([getCategory(slug), getApprovedListings(slug)])
  if (!category) notFound()

  return (
    <main className="min-h-screen bg-[#F4F7F9]">
      <Hero title={category.name} subtitle={category.description} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/categories" className="mb-6 inline-block text-sm font-semibold text-[#167D76] hover:underline">
          All categories
        </Link>
        {listings.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        ) : (
          <p className="py-20 text-center text-slate-500">No approved products in this category yet.</p>
        )}
      </div>
    </main>
  )
}
