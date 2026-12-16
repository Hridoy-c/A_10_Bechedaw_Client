"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  Bike,
  BookOpen,
  Camera,
  Coffee,
  Laptop,
  Search,
  Shirt,
  Smartphone,
  Tag,
  X,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_GROUPS,
  type CategoryGroup,
  type CategoryItem,
} from "@/lib/data/categories";
import { cn } from "@/lib/utils";

type CategoriesBrowserProps = {
  categories: readonly CategoryItem[];
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  phones: Smartphone,
  laptops: Laptop,
  furniture: Armchair,
  bikes: Bike,
  cameras: Camera,
  appliances: Coffee,
  books: BookOpen,
  fashion: Shirt,
};

function CategoryThumb({ category }: { category: CategoryItem }) {
  const [failed, setFailed] = useState(false);
  const Icon = CATEGORY_ICONS[category.slug] ?? Tag;
  const showImage = Boolean(category.image) && !failed;

  return (
    <div className="relative aspect-4/3 w-full overflow-hidden bg-ink-100">
      {showImage && category.image ? (
        <Image
          src={category.image}
          alt={category.imageAlt}
          fill
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
          onError={() => setFailed(true)}
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-primary-50/80 text-primary-700">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary-200 bg-white shadow-xs">
            <Icon className="h-8 w-8" strokeWidth={1.6} aria-hidden="true" />
          </div>
        </div>
      )}

      <span className="absolute bottom-3 left-3 rounded-lg bg-secondary-300 px-2.5 py-1 text-xs font-extrabold tabular-nums text-ink-900 shadow-xs">
        {category.listingCount} listings
      </span>
    </div>
  );
}

export default function CategoriesBrowser({ categories }: CategoriesBrowserProps) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<CategoryGroup | "All">("All");

  const filteredCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesGroup =
        selectedGroup === "All" || category.group === selectedGroup;

      if (!matchesGroup) return false;
      if (!normalizedQuery) return true;

      return (
        category.name.toLowerCase().includes(normalizedQuery) ||
        category.description.toLowerCase().includes(normalizedQuery) ||
        category.group.toLowerCase().includes(normalizedQuery) ||
        category.subcategories.some((sub) =>
          sub.toLowerCase().includes(normalizedQuery),
        )
      );
    });
  }, [categories, query, selectedGroup]);

  const hasActiveFilter = query.trim() !== "" || selectedGroup !== "All";

  const resetFilters = () => {
    setQuery("");
    setSelectedGroup("All");
  };

  return (
    <div className="space-y-8">
      {/* Filter & search toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ink-200 bg-white p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Group filter pills */}
        <div
          role="group"
          aria-label="Filter categories by group"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedGroup === "All"}
            onClick={() => setSelectedGroup("All")}
            className={cn(
              "min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:text-sm",
              selectedGroup === "All"
                ? "border-primary-700 bg-primary-700 text-white"
                : "border-ink-200 bg-white text-ink-700 hover:border-primary-700 hover:text-primary-800",
            )}
          >
            All ({categories.length})
          </button>

          {CATEGORY_GROUPS.map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedGroup(group)}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:text-sm",
                  active
                    ? "border-primary-700 bg-primary-700 text-white"
                    : "border-ink-200 bg-white text-ink-700 hover:border-primary-700 hover:text-primary-800",
                )}
              >
                {group}
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter categories..."
            aria-label="Filter categories"
            className="h-11 rounded-xl border-ink-200 bg-ink-50/70 pl-10 pr-10 text-sm text-ink-900 placeholder:text-ink-400 focus-visible:border-primary-700 focus-visible:bg-white focus-visible:ring-3 focus-visible:ring-primary-700/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear category search"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-primary-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Polite result summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-600">
        <p aria-live="polite">
          Showing{" "}
          <span className="font-semibold tabular-nums text-ink-900">
            {filteredCategories.length}
          </span>{" "}
          {filteredCategories.length === 1 ? "category" : "categories"}
          {selectedGroup !== "All" ? ` in ${selectedGroup}` : ""}
        </p>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Category Cards Grid */}
      {filteredCategories.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCategories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-colors hover:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              <CategoryThumb category={category} />

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-semibold text-primary-700">
                    {category.group}
                  </p>
                  <h2 className="mt-1 text-lg font-bold tracking-tight text-ink-900 group-hover:text-primary-800">
                    {category.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-600">
                    {category.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {category.subcategories.map((sub) => (
                      <span
                        key={sub}
                        className="rounded-full bg-ink-50 px-2.5 py-0.5 text-xs font-medium text-ink-700 ring-1 ring-ink-200/70"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-3.5 text-sm font-semibold text-primary-700">
                  <span>Browse {category.name.split(" ")[0]}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-bold text-ink-900">
            No categories match your search.
          </h2>
          <p className="mt-2 text-sm text-ink-600">
            Try another keyword or clear your active group filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-primary mt-5 h-10 rounded-xl px-5 text-sm"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
