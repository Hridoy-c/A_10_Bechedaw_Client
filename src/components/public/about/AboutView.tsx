import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ShoppingBag,
  ShieldCheck,
  Store,
  Tag,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const CHARTER_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Reviewed seller access",
    detail: "Seller accounts are checked before listings are published.",
  },
  {
    icon: Tag,
    title: "Upfront item details",
    detail: "Pricing, condition, category, and location stay clear on every card.",
  },
  {
    icon: BadgeCheck,
    title: "Grounded feedback",
    detail: "Reviews tie back to real marketplace orders rather than anonymous ratings.",
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "1",
    icon: ClipboardCheck,
    title: "Sellers are reviewed first",
    description:
      "Accounts applying to sell go through a review check before posting public listings, helping keep spam and misleading offers out.",
  },
  {
    step: "2",
    icon: Tag,
    title: "Listings stay structured",
    description:
      "Every item is organized by category, condition, and clear pricing so buyers can compare options quickly without hunting through clutter.",
  },
  {
    step: "3",
    icon: CheckCircle2,
    title: "Orders and reviews stay accountable",
    description:
      "Purchases and seller reviews are tracked through user accounts, giving both buyers and sellers a clear record of each handover.",
  },
] as const;

const BUYER_POINTS = [
  "Filter by category and search directly for what you need",
  "See item condition, location, and price clearly before deciding",
  "Track your orders and leave reviews after completed purchases",
] as const;

const SELLER_POINTS = [
  "Create a dedicated seller account and manage listings in one place",
  "Present items cleanly with structured details and clear pricing",
  "Build lasting credibility from verified buyer reviews",
] as const;

export default function AboutView() {
  return (
    <main className="bg-white">
      {/* Header & Charter split */}
      <section
        aria-labelledby="about-heading"
        className="relative overflow-hidden border-b border-ink-100 bg-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-40 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        />

        <div className="relative mx-auto w-full max-w-[85vw] py-10 sm:py-14 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-6">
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
                About us
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800 sm:text-sm">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>About Bechedaw.com</span>
              </div>

              <h1
                id="about-heading"
                className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-4xl lg:text-5xl"
              >
                A practical marketplace for buying and selling pre-owned goods locally.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
                Bechedaw brings everyday second-hand buying and selling into one
                orderly place—built around clear item information, reviewed
                seller accounts, and straightforward handovers without noise or
                clutter.
              </p>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-600">
                Whether you are upgrading a phone, furnishing a room, or
                clearing out items you no longer use, our focus is making each
                listing easy to evaluate and each transaction easier to trust.
              </p>

              <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/browse-listings"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-11 rounded-xl bg-primary-700 px-6 text-sm font-semibold text-white hover:bg-primary-800",
                  )}
                >
                  <span>Browse listings</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-xl border-ink-200 bg-white px-6 text-sm font-semibold text-ink-900 hover:border-primary-700 hover:bg-primary-50/40 hover:text-primary-800",
                  )}
                >
                  Create an account
                </Link>
              </div>
            </div>

            {/* Editorial Charter Card */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl bg-primary-900 p-6 text-white sm:p-8">
                <h2 className="text-xl font-bold tracking-tight text-white">
                  What guides our marketplace
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-primary-100/90">
                  Three practical standards behind every listing and account on
                  Bechedaw.
                </p>

                <Separator className="my-6 bg-white/15" />

                <ul className="space-y-5">
                  {CHARTER_ITEMS.map(({ icon: Icon, title, detail }) => (
                    <li key={title} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-secondary-300">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-primary-100/90">
                          {detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* How It Works (Sequential 3 steps) */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-b border-ink-100 bg-ink-50/60 py-12 sm:py-16"
      >
        <div className="mx-auto w-full max-w-[85vw]">
          <div className="max-w-2xl">
            <h2
              id="how-it-works-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              How Bechedaw works
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-ink-600">
              From seller review to completed orders, each step is designed to
              keep expectations clear on both sides.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map(({ step, icon: Icon, title, description }) => (
              <li
                key={step}
                className="flex flex-col rounded-2xl border border-ink-200 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-secondary-100 text-xs font-extrabold tabular-nums text-ink-900">
                    {step}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-ink-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Buyers & Sellers Split */}
      <section
        aria-labelledby="audience-heading"
        className="py-12 sm:py-16"
      >
        <div className="mx-auto w-full max-w-[85vw]">
          <h2
            id="audience-heading"
            className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
          >
            Built for both sides of the handover
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Buyers */}
            <div className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-white p-6 sm:p-8">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink-900">
                  For buyers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Search cleanly across categories, review item condition and
                  seller context upfront, and keep track of your orders.
                </p>

                <ul className="mt-5 space-y-3">
                  {BUYER_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-ink-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary-700"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 border-t border-ink-100 pt-5">
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  <span>Explore categories</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Sellers */}
            <div className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-ink-50/70 p-6 sm:p-8">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                  <Store className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink-900">
                  For sellers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Give quality items a clear home with structured listings,
                  clean pricing, and an account built to grow trust over time.
                </p>

                <ul className="mt-5 space-y-3">
                  {SELLER_POINTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-ink-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary-700"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 border-t border-ink-200/80 pt-5">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  <span>Register as a seller</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section aria-labelledby="about-cta-heading" className="pb-14 sm:pb-20">
        <div className="mx-auto w-full max-w-[85vw]">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-ink-200 bg-ink-50 p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2
                id="about-cta-heading"
                className="text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl"
              >
                Questions about how Bechedaw works?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
                Reach out to our team or start exploring active listings right
                away.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-ink-300 bg-white px-5 text-sm font-semibold text-ink-900 hover:border-primary-700 hover:text-primary-800",
                )}
              >
                Contact us
              </Link>
              <Link
                href="/browse-listings"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white hover:bg-primary-800",
                )}
              >
                <span>Explore listings</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
