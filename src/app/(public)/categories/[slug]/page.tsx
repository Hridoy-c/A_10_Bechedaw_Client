import Link from 'next/link'
import { notFound } from 'next/navigation'
import CategoryListings from '@/components/public/categories/CategoryListings'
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
        <CategoryListings slug={slug} initial={listings} />
      </div>
    </main>
  )
}