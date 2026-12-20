import Link from 'next/link'
import { ArrowRight, CheckCircle2, ClipboardCheck, PackageCheck } from 'lucide-react'

import { SECTION } from './home-ui'

const STEPS = [
  {
    number: '1',
    icon: ClipboardCheck,
    title: 'Browse approved listings',
    description: 'Search by category, compare condition and price, and open any listing for full details.',
  },
  {
    number: '2',
    icon: PackageCheck,
    title: 'Pay securely online',
    description: 'Check out with your card through Stripe. Your order and payment status are tracked in your account.',
  },
  {
    number: '3',
    icon: CheckCircle2,
    title: 'Receive and review',
    description: 'The seller arranges delivery. Once your order is delivered, share a review tied to your purchase.',
  },
] as const

export default function MarketplaceStepsSection() {
  return (
    <section
      aria-labelledby="home-steps-heading"
      className="border-y border-ink-100 bg-ink-50/70 py-14 sm:py-20"
    >
      <div className={SECTION}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-700">How it works</p>
          <h2
            id="home-steps-heading"
            className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl lg:text-[2rem]"
          >
            Buying and selling, kept straightforward
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
            Clear item details, reviewed sellers and accountable orders, so every handover feels calm and
            predictable.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map(({ number, icon: Icon, title, description }) => (
            <li
              key={number}
              className="relative rounded-2xl border border-ink-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <span className="absolute right-5 top-4 font-heading text-5xl font-extrabold text-ink-100">
                {number}
              </span>
              <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-primary-700 text-white shadow-md shadow-primary-900/20">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="relative mt-5 text-lg font-bold tracking-tight text-ink-900">{title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-600">{description}</p>
            </li>
          ))}
        </ol>

        <div className="mt-9 text-center">
          <Link
            href="/about"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"
          >
            Learn more about Bechedaw
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}