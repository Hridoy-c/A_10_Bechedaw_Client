import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Star,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { HeroRevealItem, HeroStaggerGroup } from "./HeroMotion";
import HeroSearch from "./HeroSearch";
import HeroVisualShowcase from "./HeroVisualShowcase";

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
          {/* Left column: Choreographed headline, search & actions */}
          <div className="lg:col-span-6">
            <HeroStaggerGroup>
              <HeroRevealItem>
                <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800 sm:text-sm">
                  <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Verified community marketplace</span>
                </div>
              </HeroRevealItem>

              <HeroRevealItem>
                <h1
                  id="hero-heading"
                  className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-4xl lg:text-[3.125rem]"
                >
                  Buy and sell pre-owned goods with trusted local sellers.
                </h1>
              </HeroRevealItem>

              <HeroRevealItem>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
                  Discover quality second-hand electronics, furniture, bikes, and
                  everyday essentials—backed by moderated listings, clear condition
                  details, and verified seller accounts.
                </p>
              </HeroRevealItem>

              <HeroRevealItem className="mt-7">
                <HeroSearch />
              </HeroRevealItem>

              <HeroRevealItem className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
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
              </HeroRevealItem>

              <HeroRevealItem className="mt-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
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
              </HeroRevealItem>
            </HeroStaggerGroup>
          </div>

          {/* Right column: Interactive Photographic Showcase */}
          <div className="lg:col-span-6">
            <HeroVisualShowcase />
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
