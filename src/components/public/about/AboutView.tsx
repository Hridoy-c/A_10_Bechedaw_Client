import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Info,
  MessageCircleQuestion,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Truck,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { HomeData } from "@/lib/api/home";
import { cn } from "@/lib/utils";
import PageHero, { HeroStats } from "../shared/PageHero";
import FaqList from "../shared/FaqList";
import { ABOUT_FAQS } from "@/lib/data/support-faqs";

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

const SAFEGUARDS = [
  {
    icon: CreditCard,
    title: "Secure card payments",
    detail: "Payments are handled by Stripe. Bechedaw never stores your card details.",
  },
  {
    icon: RefreshCcw,
    title: "No double sales",
    detail: "If two buyers pay for one item, the first is kept and the other is refunded automatically.",
  },
  {
    icon: Truck,
    title: "Tracked delivery",
    detail: "Orders move from paid to delivered, and both sides can follow the status.",
  },
  {
    icon: Star,
    title: "Reviews from real orders",
    detail: "Only buyers with a delivered order can review, so ratings stay honest.",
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

const formatNumber = (value: number) => value.toLocaleString("en-US");

export default function AboutView({ stats }: { stats: HomeData["stats"] }) {
  const hasStats = stats.listings + stats.sellers + stats.categories + stats.delivered > 0;

  return (
    <main className="bg-white">
      {/* Hero */}
      <PageHero
        headingId="about-heading"
        crumbs={[{ label: "Home", href: "/" }, { label: "About us" }]}
        eyebrow="About Bechedaw.com"
        icon={Info}
        title="A practical marketplace for buying and selling pre-owned goods locally."
        subtitle="Bechedaw brings everyday second-hand buying and selling into one orderly place, built around clear item information, reviewed seller accounts and straightforward handovers."
      >
        <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <Link
            href="/browse-listings"
            className="btn-secondary h-11 rounded-xl px-6"
          >
            <span>Browse listings</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
          >
            Create an account
          </Link>
        </div>

        {hasStats && (
          <HeroStats
            items={[
              { label: "Active listings", value: formatNumber(stats.listings) },
              { label: "Verified sellers", value: formatNumber(stats.sellers) },
              { label: "Categories", value: formatNumber(stats.categories) },
              { label: "Orders delivered", value: formatNumber(stats.delivered) },
            ]}
          />
        )}
      </PageHero>

      {/* Mission + charter */}
      <section
        aria-labelledby="mission-heading"
        className="border-b border-ink-100 py-12 sm:py-16"
      >
        <div className="container-x grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary-700">
              Our mission
            </p>
            <h2
              id="mission-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Make every second-hand deal easy to evaluate and easy to trust.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-600">
              Whether you are upgrading a phone, furnishing a room, or clearing out items
              you no longer use, our focus is making each listing easy to evaluate and each
              transaction easier to trust.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-600">
              Instead of scattered posts and unclear offers, Bechedaw gives buyers and
              sellers one structured place with the same standards for everyone: reviewed
              accounts, consistent listing details and a clear order record.
            </p>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-2xl bg-primary-900 p-6 text-white sm:p-8">
              <h3 className="text-xl font-bold tracking-tight">What guides our marketplace</h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-100/90">
                Three practical standards behind every listing and account on Bechedaw.
              </p>

              <Separator className="my-6 bg-white/15" />

              <ul className="space-y-5">
                {CHARTER_ITEMS.map(({ icon: Icon, title, detail }) => (
                  <li key={title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-secondary-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-primary-100/90">{detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-b border-ink-100 bg-ink-50/60 py-12 sm:py-16"
      >
        <div className="container-x">
          <div className="max-w-2xl">
            <h2
              id="how-it-works-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              How Bechedaw works
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-ink-600">
              From seller review to completed orders, each step is designed to keep
              expectations clear on both sides.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map(({ step, icon: Icon, title, description }) => (
              <li
                key={step}
                className="flex flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-secondary-100 text-xs font-extrabold tabular-nums text-ink-900">
                    {step}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-ink-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safeguards */}
      <section aria-labelledby="safeguards-heading" className="py-12 sm:py-16">
        <div className="container-x">
          <div className="max-w-2xl">
            <h2
              id="safeguards-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Trust built into every order
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-ink-600">
              The checkout and order flow is designed to protect both the buyer and the seller.
            </p>
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SAFEGUARDS.map(({ icon: Icon, title, detail }) => (
              <li key={title} className="rounded-2xl border border-ink-200 bg-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-ink-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Buyers and sellers */}
      <section
        aria-labelledby="audience-heading"
        className="border-y border-ink-100 bg-ink-50/60 py-12 sm:py-16"
      >
        <div className="container-x">
          <h2
            id="audience-heading"
            className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
          >
            Built for both sides of the handover
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-white p-6 sm:p-8">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink-900">For buyers</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Search cleanly across categories, review item condition and seller context
                  upfront, and keep track of your orders.
                </p>

                <ul className="mt-5 space-y-3">
                  {BUYER_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-ink-700">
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

            <div className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-white p-6 sm:p-8">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                  <Store className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink-900">For sellers</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">
                  Give quality items a clear home with structured listings, clean pricing, and
                  an account built to grow trust over time.
                </p>

                <ul className="mt-5 space-y-3">
                  {SELLER_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-ink-700">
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

      {/* FAQ */}
      <section aria-labelledby="about-faq-heading" className="py-12 sm:py-16">
        <div className="container-x grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <MessageCircleQuestion className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2
              id="about-faq-heading"
              className="mt-5 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Frequently asked questions
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-600">
              Quick answers about selling, payments and how orders work.
            </p>
          </div>

          <div className="lg:col-span-7">
            <FaqList items={ABOUT_FAQS} />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section aria-labelledby="about-cta-heading" className="pb-14 sm:pb-20">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary-900 p-6 text-white sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2
                id="about-cta-heading"
                className="text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                Questions about how Bechedaw works?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-100/90 sm:text-base">
                Reach out to our team or start exploring active listings right away.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-white/25 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/10 hover:text-white",
                )}
              >
                Contact us
              </Link>
              <Link href="/browse-listings" className="btn-secondary h-11 rounded-xl px-5">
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