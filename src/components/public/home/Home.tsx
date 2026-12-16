import Link from "next/link";
import {
  Armchair,
  ArrowRight,
  BadgeCheck,
  Bike,
  CheckCircle2,
  Lock,
  MapPin,
  ShieldCheck,
  Smartphone,
  Star,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import HeroSearch from "./HeroSearch";

const POPULAR_CATEGORIES = [
  { href: "/categories/phones", label: "Phones" },
  { href: "/categories/furniture", label: "Furniture" },
  { href: "/categories/bikes", label: "Bikes" },
  { href: "/categories/laptops", label: "Laptops" },
  { href: "/categories/books", label: "Books" },
] as const;

const TRUST_PILLARS = [
  {
    title: "Verified sellers",
    description: "Every seller account is reviewed before publishing listings.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated listings",
    description: "Items carry clear photos, condition grades, and transparent prices.",
    icon: CheckCircle2,
  },
  {
    title: "Protected checkout",
    description: "Server-verified order totals and payment status tracking.",
    icon: Lock,
  },
  {
    title: "Order-backed reviews",
    description: "Seller ratings are grounded in verified completed orders.",
    icon: Star,
  },
] as const;

const SECONDARY_LISTINGS = [
  {
    title: "Standing desk, oak",
    price: "৳9,500",
    location: "Dhaka",
    condition: "Good",
    icon: Armchair,
    tileClass: "bg-secondary-100 text-secondary-700",
  },
  {
    title: "Hybrid bike, 21-speed",
    price: "৳17,000",
    location: "Sylhet",
    condition: "Used",
    icon: Bike,
    tileClass: "bg-ink-100 text-ink-700",
  },
] as const;

export default function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-ink-100 bg-white"
    >
      {/* Subtle architectural dot backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-40 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
      />

      <div className="relative mx-auto w-full max-w-[85vw] pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Value proposition, search & actions */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800 sm:text-sm">
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Verified community marketplace</span>
            </div>

            <h1
              id="hero-heading"
              className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-4xl lg:text-[3.125rem]"
            >
              Buy and sell pre-owned goods with trusted local sellers.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              Discover quality second-hand electronics, furniture, bikes, and
              everyday essentials—backed by moderated listings, clear condition
              details, and verified seller accounts.
            </p>

            <div className="mt-7">
              <HeroSearch />
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link
                href="/browse-listings"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-primary-700 px-6 text-sm font-semibold text-white shadow-xs hover:bg-primary-800",
                )}
              >
                <span>Explore listings</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-ink-200 bg-white px-6 text-sm font-semibold text-ink-900 hover:border-primary-700 hover:bg-primary-50/40 hover:text-primary-800",
                )}
              >
                Start selling
              </Link>
            </div>

            {/* Category quick links */}
            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="font-medium text-ink-500">Popular:</span>
              {POPULAR_CATEGORIES.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  className="rounded-full border border-ink-200 bg-white px-3 py-1 font-medium text-ink-700 transition-colors hover:border-primary-700 hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right column: Structured Marketplace Handover Board */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-ink-200 bg-ink-50/80 p-4 sm:p-6">
              {/* Spotlight listing */}
              <div className="rounded-xl border border-ink-200 bg-white p-4 sm:p-5">
                <div className="relative flex h-44 items-center justify-center rounded-xl bg-primary-50 text-primary-700 sm:h-52">
                  <Smartphone className="h-16 w-16" strokeWidth={1.4} aria-hidden="true" />
                  <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink-800 ring-1 ring-ink-200">
                    Like new
                  </span>
                  <span className="absolute -bottom-3 left-3 rounded-lg bg-secondary-300 px-3 py-1 text-base font-extrabold tabular-nums text-ink-900 shadow-xs">
                    ৳58,000
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold tracking-tight text-ink-900">
                      iPhone 13 (128 GB)
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink-500">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Chattogram</span>
                    </p>
                  </div>

                  <Link
                    href="/browse-listings"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                  >
                    <span>View listings</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Secondary compact listings */}
              <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
                {SECONDARY_LISTINGS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-3.5"
                    >
                      <div
                        className={cn(
                          "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                          item.tileClass,
                        )}
                      >
                        <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink-900">
                          {item.title}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold tabular-nums text-primary-700">
                            {item.price}
                          </span>
                          <span className="text-ink-500">{item.location}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer strip inside showcase board */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-900 px-4 py-3 text-white">
                <div className="flex items-center gap-2 text-xs font-medium text-primary-100 sm:text-sm">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-secondary-300" aria-hidden="true" />
                  <span>Every seller reviewed before listing</span>
                </div>
                <Link
                  href="/categories"
                  className="text-xs font-semibold text-secondary-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300 sm:text-sm"
                >
                  Browse categories
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Separator className="mb-8 mt-12 bg-ink-200 lg:mt-16" />

        {/* 4-Column Marketplace Trust Strip */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-ink-900">
                    {pillar.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600 sm:text-sm">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
