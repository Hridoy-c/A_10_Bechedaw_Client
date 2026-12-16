import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, PackageCheck } from "lucide-react";

const STEPS = [
  {
    number: "1",
    icon: ClipboardCheck,
    title: "Browse reviewed listings",
    description:
      "Search by category, inspect item condition, and compare asking prices before deciding.",
  },
  {
    number: "2",
    icon: PackageCheck,
    title: "Place a protected order",
    description:
      "Checkout totals and payment statuses are tracked cleanly through your account.",
  },
  {
    number: "3",
    icon: CheckCircle2,
    title: "Leave order-backed feedback",
    description:
      "Once an order is delivered, buyers share reviews tied to verified purchases.",
  },
] as const;

export default function MarketplaceStepsSection() {
  return (
    <section
      aria-labelledby="home-steps-heading"
      className="border-b border-ink-100 bg-ink-50/70 py-12 sm:py-16"
    >
      <div className="mx-auto grid w-full max-w-[85vw] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h2
            id="home-steps-heading"
            className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
          >
            Buying and selling, kept straightforward.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            Bechedaw focuses on clear item details, seller verification, and
            order accountability—so local handovers feel calm and predictable.
          </p>

          <Link
            href="/about"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>Learn how Bechedaw works</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          {STEPS.map(({ number, icon: Icon, title, description }) => (
            <li
              key={number}
              className="flex flex-col rounded-2xl border border-ink-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-secondary-100 text-xs font-extrabold tabular-nums text-ink-900">
                  {number}
                </span>
              </div>

              <h3 className="mt-4 text-base font-bold tracking-tight text-ink-900">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
