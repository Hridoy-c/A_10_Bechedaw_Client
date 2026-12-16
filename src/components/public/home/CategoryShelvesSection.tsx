import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/lib/data/categories";

const PHOTO_CATEGORIES = CATEGORIES.filter((category) => Boolean(category.image));

export default function CategoryShelvesSection() {
  return (
    <section
      aria-labelledby="home-shelves-heading"
      className="border-b border-ink-100 bg-ink-50/60 py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-[85vw]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="home-shelves-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Explore by shelf
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Jump straight into the categories people browse most across the
              marketplace.
            </p>
          </div>

          <Link
            href="/categories"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>All categories</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {PHOTO_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white transition-colors hover:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              <div className="relative aspect-4/3 w-full overflow-hidden bg-ink-100">
                {category.image && (
                  <Image
                    src={category.image}
                    alt={category.imageAlt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 17vw"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-ink-900 group-hover:text-primary-800">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium tabular-nums text-ink-500">
                    {category.listingCount} listings
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
