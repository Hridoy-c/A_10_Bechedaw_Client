import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Sparkles } from "lucide-react";

const QUICK_PICKS = [
  {
    href: "/browse-listings?maxPrice=10000",
    title: "Finds under ৳10,000",
    subtitle: "Books, study desks, outerwear, and everyday essentials",
    countLabel: "Budget picks",
    image: "/images/categories/books.jpg",
    imageAlt: "Stack of pre-owned hardcover and paperback books",
  },
  {
    href: "/categories/phones",
    title: "Like-new electronics",
    subtitle: "Inspected phones, ultrabooks, and accessories from verified sellers",
    countLabel: "Top shelf",
    image: "/images/categories/phones.jpg",
    imageAlt: "Sleek smartphone resting on a stone surface",
  },
] as const;

export default function CuratedCollectionsSection() {
  return (
    <section
      aria-labelledby="curated-finds-heading"
      className="border-b border-ink-100 bg-ink-50/60 py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-[85vw]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="curated-finds-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Curated picks
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Standout pre-owned items and quick shortcuts to popular price
              ranges.
            </p>
          </div>

          <Link
            href="/browse-listings"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>Explore all picks</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Featured Spotlight Listing */}
          <Link
            href="/browse-listings/listing-laptop-ultrabook"
            className="group grid overflow-hidden rounded-2xl border border-ink-200 bg-white transition-colors hover:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:grid-cols-12 lg:col-span-7"
          >
            <div className="relative aspect-4/3 w-full bg-ink-100 sm:col-span-6 sm:aspect-auto sm:min-h-64">
              <Image
                src="/images/categories/laptops.jpg"
                alt="Aluminum 14-inch laptop resting on an oak desk"
                fill
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 30vw"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-lg bg-secondary-300 px-3 py-1 text-sm font-extrabold tabular-nums text-ink-900 shadow-xs">
                ৳64,500
              </span>
            </div>

            <div className="flex flex-col justify-between p-6 sm:col-span-6">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-800">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Featured handover</span>
                </div>

                <h3 className="mt-3.5 text-xl font-bold leading-snug tracking-tight text-ink-900 group-hover:text-primary-800">
                  Aluminum 14-inch Laptop, 16 GB RAM
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Clean battery health, original charger included, and checked
                  keyboard &amp; display. Ideal for daily study or work.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-ink-100 pt-4 text-xs text-ink-600">
                <span className="inline-flex items-center gap-1 font-medium text-ink-800">
                  <MapPin className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
                  Dhaka
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-primary-700">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Nadia Rahman
                </span>
              </div>
            </div>
          </Link>

          {/* Two Stacked Shortcut Cards */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {QUICK_PICKS.map((pick) => (
              <Link
                key={pick.title}
                href={pick.href}
                className="group flex flex-1 items-center gap-4 overflow-hidden rounded-2xl border border-ink-200 bg-white p-4 transition-colors hover:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-ink-100 sm:h-28 sm:w-32">
                  <Image
                    src={pick.image}
                    alt={pick.imageAlt}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-ink-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 ring-1 ring-ink-200/70">
                    {pick.countLabel}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-ink-900 group-hover:text-primary-800 sm:text-lg">
                    {pick.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-600 sm:text-sm">
                    {pick.subtitle}
                  </p>
                </div>

                <ArrowRight
                  className="h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-700"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
