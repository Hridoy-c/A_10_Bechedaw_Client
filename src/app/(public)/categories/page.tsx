import CategoryGrid from '@/components/public/categories/CategoryGrid'
import Hero from '@/components/public/categories/Hero'
import { getCategories } from '@/lib/categories'

export const metadata = { title: 'Categories | Bechedaw.com' }

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <main className="min-h-screen bg-[#F4F7F9]">
      <Hero title="Explore Categories" subtitle="Find amazing pre-owned products across different categories." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CategoryGrid categories={categories} />
      </div>
    </main>
  )
}
