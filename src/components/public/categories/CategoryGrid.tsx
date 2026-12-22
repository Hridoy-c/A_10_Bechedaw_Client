"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Search, Tag, X } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CATEGORY_META } from "@/components/public/browse-listings/listing-options";
import type { Category } from "@/lib/categories";

export const GRID = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

const SORTS = [
  { value: "name", label: "Name (A–Z)" },
  { value: "popular", label: "Most listings" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

function listingLabel(count: number) {
  return `${count} ${count === 1 ? "listing" : "listings"}`;
}

function CategoryCard({ category }: { category: Category }) {
  const meta = CATEGORY_META[category.name as keyof typeof CATEGORY_META];
  const Icon = meta?.icon ?? Tag;
  const tint = meta?.tint ?? "bg-primary-50 text-primary-700";
  const count = category.approvedCount;

  return (
    <Link
      href={`/categories/${category.slug}`}
      aria-label={`${category.name}${count != null ? `, ${listingLabel(count)}` : ""}`}
      className="group rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
    >
      <Card className="h-full gap-0 overflow-hidden rounded-3xl border-ink-100 p-0 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:border-primary-200 group-hover:shadow-xl group-hover:shadow-primary-900/5 motion-reduce:transform-none motion-reduce:transition-none">
        <div
          className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden ${tint}`}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/80 shadow-sm ring-1 ring-ink-100 transition duration-300 group-hover:scale-105 motion-reduce:transform-none">
            <Icon className="h-10 w-10" strokeWidth={1.5} aria-hidden="true" />
          </span>

          {category.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none"
            />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-900/40 to-transparent"
          />

          {count != null && (
            <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink-800 shadow-sm backdrop-blur">
              {listingLabel(count)}
            </span>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col p-5">
          <h2 className="font-heading text-lg font-semibold text-ink-900 transition-colors group-hover:text-primary-800">
            {category.name}
          </h2>
          <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-relaxed text-ink-500">
            {category.description || `Browse pre-owned ${category.name.toLowerCase()} from reviewed sellers.`}
          </p>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-100 pt-4 text-sm">
            <span className="text-xs font-medium uppercase tracking-wide text-ink-400">
              Explore now
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary-700">
              View category
              <ArrowRight
                className="h-4 w-4 transition group-hover:translate-x-1 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortValue>("name");

  const term = query.trim().toLowerCase();

  // Search matches both the name and the description.
  const shown = useMemo(() => {
    const filtered = categories.filter(
      (category) =>
        category.name.toLowerCase().includes(term) ||
        (category.description ?? "").toLowerCase().includes(term),
    );

    return [...filtered].sort((a, b) =>
      sort === "popular"
        ? (b.approvedCount ?? 0) - (a.approvedCount ?? 0) || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name),
    );
  }, [categories, term, sort]);

  if (!categories.length) {
    return (
      <div className="rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-20 text-center shadow-sm">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <Tag className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-ink-900">No categories yet</h2>
        <p className="mt-1 text-sm text-ink-500">Please check back soon.</p>
        <Link href="/browse-listings" className="btn-primary mt-6">
          Browse all listings
        </Link>
      </div>
    );
  }

  const clearSearch = () => {
    setQuery("");
    toast.success("Search cleared", { description: "Showing all categories." });
  };

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Search categories"
            placeholder="Search categories..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 border-ink-200 bg-white pl-9 pr-9 shadow-sm focus-visible:border-primary-600 focus-visible:ring-primary-200"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-400 transition-colors hover:bg-ink-50 hover:text-ink-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <select
          aria-label="Sort categories"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortValue)}
          className="h-11 rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-900 shadow-sm focus-visible:border-primary-600 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-200"
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <p
          role="status"
          aria-live="polite"
          className="text-sm text-ink-500 sm:ml-auto"
        >
          Showing <span className="font-semibold text-ink-800">{shown.length}</span> of{" "}
          {categories.length} categories
        </p>
      </div>

      {shown.length ? (
        <div className={GRID}>
          {shown.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center shadow-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <Search className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-4 text-ink-600">No category matches “{query.trim()}”.</p>
          <Button variant="outline" className="mt-4" onClick={clearSearch}>
            Clear search
          </Button>
        </div>
      )}
    </>
  );
}