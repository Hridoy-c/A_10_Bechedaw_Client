import Link from "next/link";
import {
  ArrowRight,
  HelpCircle,
  Lightbulb,
  Mail,
  MessageCircleQuestion,
  MessagesSquare,
  ShieldAlert,
  Store,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import ContactForm from "./ContactForm";
import PageHero from "../shared/PageHero";
import FaqList from "../shared/FaqList";
import { CONTACT_FAQS } from "@/lib/data/support-faqs";

const SUPPORT_TOPICS = [
  {
    icon: Store,
    title: "Seller verification",
    detail: "Questions about becoming an approved seller or updating your profile.",
  },
  {
    icon: ShieldAlert,
    title: "Listing concerns",
    detail: "Report inaccurate descriptions, duplicate items, or policy concerns.",
  },
  {
    icon: HelpCircle,
    title: "Order & account support",
    detail: "Help with an existing order reference or account access.",
  },
] as const;

const TIPS = [
  "Add the listing title or order reference",
  "Describe what happened and what you expected",
  "Never share your password or card number",
] as const;

const QUICK_LINKS = [
  { href: "/about", label: "How Bechedaw works" },
  { href: "/browse-listings", label: "Browse active listings" },
  { href: "/register", label: "Create a buyer or seller account" },
] as const;

export default function ContactView() {
  return (
    <main className="bg-ink-50/50">
      <PageHero
        headingId="contact-heading"
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        eyebrow="We’re here to help"
        icon={MessagesSquare}
        title="Contact Bechedaw"
        subtitle="Need help with a listing, seller account, or order? Send us a message below or reach out directly by email."
      />

      {/* Form + support channels */}
      <section className="py-10 sm:py-14">
        <div className="container-x grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-primary-900 p-6 text-white sm:p-8">
              <h2 className="text-xl font-bold tracking-tight">Direct support</h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-100/90">
                Include your listing title or order reference when reaching out so we can
                review your request quickly.
              </p>

              <div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-300 text-ink-900">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-primary-100">Support email</p>
                    <a
                      href="mailto:support@bechedaw.com"
                      className="block truncate text-sm font-bold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300 sm:text-base"
                    >
                      support@bechedaw.com
                    </a>
                  </div>
                </div>
              </div>

              <Separator className="my-6 bg-white/15" />

              <ul className="space-y-4">
                {SUPPORT_TOPICS.map(({ icon: Icon, title, detail }) => (
                  <li key={title} className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-secondary-300" aria-hidden="true" />
                    <div>
                      <h3 className="text-sm font-bold text-white">{title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-primary-100/90 sm:text-sm">
                        {detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tips */}
            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink-900">
                <Lightbulb className="h-4 w-4 text-secondary-600" aria-hidden="true" />
                For a faster reply
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-ink-600">
                {TIPS.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick links */}
            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <h2 className="text-base font-bold text-ink-900">Quick links</h2>
              <p className="mt-1.5 text-sm text-ink-600">
                Looking to explore the marketplace or set up your account?
              </p>

              <ul className="mt-4 divide-y divide-ink-100 text-sm">
                {QUICK_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="flex min-h-11 items-center justify-between py-2 font-semibold text-ink-800 transition-colors hover:text-primary-700"
                    >
                      <span>{label}</span>
                      <ArrowRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* FAQ */}
      <section
        aria-labelledby="contact-faq-heading"
        className="border-t border-ink-100 bg-white py-12 sm:py-16"
      >
        <div className="container-x grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <MessageCircleQuestion className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2
              id="contact-faq-heading"
              className="mt-5 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Before you write
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-600">
              Your question may already be answered here.
            </p>
          </div>

          <div className="lg:col-span-7">
            <FaqList items={CONTACT_FAQS} />
          </div>
        </div>
      </section>
    </main>
  );
}