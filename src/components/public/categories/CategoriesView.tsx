import Link from "next/link";
import { ArrowRight, ChevronRight, Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/data/categories";
import { cn } from "@/lib/utils";
import CategoriesBrowser from "./CategoriesBrowser";

const TOTAL_LISTINGS = CATEGORIES.reduce((sum, item) => sum + item.listingCount, 0);

export default function CategoriesView() {
  return (
    <main className="bg-ink-50/50">
      {/* Page Header */}
      <section
        aria-labelledby="categories-heading"
        className="relative overflow-hidden border-b border-ink-100 bg-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-40 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        />

        <div className="relative mx-auto w-full max-w-[85vw] py-10 sm:py-12">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex items-center gap-1.5 text-sm text-ink-500">
              <li>
                <Link
                  href="/"
                  className="font-medium transition-colors hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-4 w-4 text-ink-400" />
              </li>
              <li className="font-semibold text-ink-800" aria-current="page">
                Categories
              </li>
            </ol>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800 sm:text-sm">
                <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Marketplace directory</span>
              </div>

              <h1
                id="categories-heading"
                className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl lg:text-[2.75rem]"
              >
                Browse by category
              </h1>
              <p className="mt-3 text-base leading-relaxed text-ink-600 sm:text-lg">
                Explore pre-owned electronics, home essentials, bikes, and study
                gear organized cleanly by shelf.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink-200 bg-ink-50/80 px-4 py-3 text-sm">
              <div>
                <p className="text-xs font-medium text-ink-500">Categories</p>
                <p className="font-extrabold tabular-nums text-ink-900">
                  {CATEGORIES.length}
                </p>
              </div>
              <div className="h-7 w-px bg-ink-200" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-ink-500">Sample items</p>
                <p className="font-extrabold tabular-nums text-primary-700">
                  {TOTAL_LISTINGS}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Directory */}
      <section aria-label="Category directory" className="py-10 sm:py-12">
        <div className="mx-auto w-full max-w-[85vw]">
          <CategoriesBrowser categories={CATEGORIES} />
        </div>
      </section>

      {/* Bottom Seller Prompt */}
      <section aria-labelledby="categories-cta-heading" className="pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-[85vw]">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary-900 p-6 text-white sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2
                id="categories-cta-heading"
                className="text-xl font-extrabold tracking-tight text-white sm:text-2xl"
              >
                Have an item that fits one of these shelves?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-100/90 sm:text-base">
                Create a seller account or browse all active listings across the
                marketplace.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/browse-listings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-white/25 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/10 hover:text-white",
                )}
              >
                All listings
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-secondary-300 px-5 text-sm font-bold text-ink-900 hover:bg-secondary-200",
                )}
              >
                <span>Start selling</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
