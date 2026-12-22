import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import CategoryListings from "@/components/public/categories/CategoryListings";
import Hero from "@/components/public/categories/Hero";
import { getApprovedListings, getCategory } from "@/lib/categories";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) return { title: "Category not found | Bechedaw.com" };

  return {
    title: `${category.name} | Bechedaw.com`,
    description:
      category.description ??
      `Browse pre-owned ${category.name.toLowerCase()} from reviewed sellers on Bechedaw.com.`,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const [category, listings] = await Promise.all([getCategory(slug), getApprovedListings(slug)]);
  if (!category) notFound();

  return (
    <main className="min-h-screen bg-ink-50">
      <Hero
        eyebrow="Category"
        title={category.name}
        subtitle={category.description}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
        stats={[
          {
            label: "Active listings",
            value: (category.approvedCount ?? 0).toLocaleString("en-US"),
          },
        ]}
      />

      <div className="container-x py-10">
        <Link
          href="/categories"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All categories
        </Link>
        <CategoryListings slug={slug} initial={listings} />
      </div>
    </main>
  );
}