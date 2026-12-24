
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  ShieldCheck,
  Tag,
} from "lucide-react";

import CategoryGrid from "@/components/public/categories/CategoryGrid";
import Hero from "@/components/public/categories/Hero";
import { getCategories } from "@/lib/categories";

export const instant = false

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description:
    "Browse pre-owned electronics, furniture, vehicles, books, fashion and more from reviewed sellers on Bechedaw.com.",
};

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Reviewed sellers",
    detail: "Seller accounts are checked before listings go live.",
  },
  {
    icon: Tag,
    title: "Clear condition labels",
    detail: "Price, condition and location are shown on every card.",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    detail: "Pay by card through Stripe at checkout.",
  },
] as const;

export default async function CategoriesPage() {
  // Load live category data at request time instead of during prerendering.
  await connection();

  const categories = await getCategories();

  const totalListings = categories.reduce(
    (sum, category) => sum + (category.approvedCount ?? 0),
    0,
  );

  return (
    <main className="min-h-screen bg-ink-50 text-ink-900">
      <Hero
        title="Explore categories"
        subtitle="Find quality pre-owned products across every category, from trusted and reviewed sellers."
        stats={[
          {
            label: "Categories",
            value: categories.length.toLocaleString("en-US"),
          },
          {
            label: "Active listings",
            value: totalListings.toLocaleString("en-US"),
          },
        ]}
      />

      <section
        aria-label="Why shop on Bechedaw"
        className="border-b border-ink-100 bg-white"
      >
        <ul className="container-x grid gap-4 py-5 sm:grid-cols-3 sm:gap-6">
          {TRUST_POINTS.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <div>
                <p className="text-sm font-semibold text-ink-900">
                  {title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
                  {detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="all-categories-heading"
        className="container-x py-10 sm:py-14"
      >
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="all-categories-heading"
              className="font-heading text-2xl font-semibold tracking-tight text-ink-900"
            >
              All categories
            </h2>

            <p className="mt-1 text-sm text-ink-500">
              Browse by what you need, or explore every available listing.
            </p>
          </div>

          <Link href="/browse-listings" className="btn-outline self-start">
            Browse all listings
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <CategoryGrid categories={categories} />
      </section>

      <section
        aria-labelledby="categories-cta-heading"
        className="pb-14 sm:pb-20"
      >
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary-900 p-6 text-white sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-secondary-300">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                Have something to sell?
              </span>

              <h2
                id="categories-cta-heading"
                className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                Can’t find the right category?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-primary-100/90 sm:text-base">
                Tell us what you are looking for, or open a seller account and
                reach buyers in every category.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
              >
                Contact us
              </Link>

              <Link
                href="/register"
                className="btn-secondary h-11 rounded-xl px-5"
              >
                Start selling
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
