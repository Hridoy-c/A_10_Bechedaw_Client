import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  FileCheck2,
  Handshake,
  LifeBuoy,
  Scale,
  ShieldCheck,
  ShieldUser,
  Store,
  Truck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { TERMS_LAST_UPDATED, TERMS_SECTIONS } from "@/lib/data/terms-content";
import PageHero from "../shared/PageHero";

const SECTION_ICONS: Record<string, LucideIcon> = {
  "account-registration": Users,
  "buyer-and-seller-responsibilities": Handshake,
  "listing-moderation": ClipboardList,
  "product-condition-and-accuracy": Store,
  "payments-and-refunds": CreditCard,
  "orders-and-delivery": Truck,
  "reviews-and-prohibited-behaviour": Scale,
  "account-suspension-and-enforcement": ShieldUser,
  "privacy-and-security": ShieldCheck,
  "contact-us": LifeBuoy,
};

export default function TermsView() {
  return (
    <main className="bg-white">
      <PageHero
        headingId="terms-heading"
        crumbs={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
        eyebrow="Terms & Conditions"
        icon={FileCheck2}
        title="The rules for buying and selling on Bechedaw.com"
        subtitle="These terms explain how accounts, seller verification, listings, payments, orders, reviews and account enforcement work on Bechedaw.com."
      />

      <section className="container-x py-10 sm:py-14 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-ink-100 bg-ink-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-500">
                On this page
              </p>
              <nav aria-label="Terms sections" className="mt-3">
                <ol className="space-y-1.5">
                  {TERMS_SECTIONS.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-600 transition-colors hover:bg-white hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                      >
                        <span className="w-5 shrink-0 text-xs font-semibold tabular-nums text-ink-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <p className="mt-4 border-t border-ink-200 pt-3 text-xs text-ink-500">
                Last updated: {TERMS_LAST_UPDATED}
              </p>
            </div>
          </aside>

          <div className="min-w-0 space-y-6">
            <div className="rounded-2xl border border-primary-100 bg-primary-50/60 p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-primary-900">
                By creating an account, applying as a seller, listing an item or
                placing an order, you agree to follow these terms. If you do not
                agree, do not use the marketplace.
              </p>
            </div>

            <div className="space-y-5">
              {TERMS_SECTIONS.map((section, index) => {
                const Icon = SECTION_ICONS[section.id] ?? ClipboardList;
                return (
                  <article
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 rounded-2xl border border-ink-100 bg-white p-5 shadow-xs sm:p-6"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                          {String(index + 1).padStart(2, "0")}
                        </p>
                        <h2 className="mt-0.5 font-heading text-xl font-bold tracking-tight text-ink-900">
                          {section.title}
                        </h2>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 pl-0 sm:pl-[54px]">
                      {section.paragraphs.map((paragraph) => (
                        <p
                          key={paragraph}
                          className="text-sm leading-relaxed text-ink-600 sm:text-[15px]"
                        >
                          {paragraph}
                        </p>
                      ))}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="space-y-2 pt-1">
                          {section.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-600 sm:text-[15px]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-100 bg-ink-50/70 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="font-heading text-lg font-bold text-ink-900">
                  Need help with an order or account?
                </p>
                <p className="mt-1 text-sm text-ink-600">
                  Send us the order reference or listing title through the
                  contact form.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                Contact support
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
