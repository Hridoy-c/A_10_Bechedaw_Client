import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  HelpCircle,
  Mail,
  ShieldAlert,
  Store,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import ContactForm from "./ContactForm";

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

export default function ContactView() {
  return (
    <main className="bg-ink-50/50">
      {/* Page Header */}
      <section
        aria-labelledby="contact-heading"
        className="relative overflow-hidden border-b border-ink-100 bg-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-40 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        />

        <div className="relative mx-auto w-full max-w-[85vw] py-10 sm:py-12">
          <nav aria-label="Breadcrumb" className="mb-5">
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
                Contact
              </li>
            </ol>
          </nav>

          <h1
            id="contact-heading"
            className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl lg:text-[2.75rem]"
          >
            Contact Bechedaw
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-600 sm:text-lg">
            Need help with a listing, seller account, or order? Send us a
            message below or reach out directly by email.
          </p>
        </div>
      </section>

      {/* Main Content Split */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto grid w-full max-w-[85vw] grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          {/* Right: Direct channels & guidance */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-primary-900 p-6 text-white sm:p-8">
              <h2 className="text-xl font-bold tracking-tight text-white">
                Direct support
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-100/90">
                Include your listing title or order reference when reaching out
                so we can review your request quickly.
              </p>

              <div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-300 text-ink-900">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-primary-100">
                      Support email
                    </p>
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
                    <Icon
                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-secondary-300"
                      aria-hidden="true"
                    />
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

            {/* Helpful shortcuts */}
            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <h2 className="text-base font-bold text-ink-900">
                Quick links
              </h2>
              <p className="mt-1.5 text-sm text-ink-600">
                Looking to explore the marketplace or set up your account?
              </p>

              <ul className="mt-4 divide-y divide-ink-100 text-sm">
                <li>
                  <Link
                    href="/about"
                    className="flex min-h-11 items-center justify-between py-2 font-semibold text-ink-800 transition-colors hover:text-primary-700"
                  >
                    <span>How Bechedaw works</span>
                    <ArrowRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/browse-listings"
                    className="flex min-h-11 items-center justify-between py-2 font-semibold text-ink-800 transition-colors hover:text-primary-700"
                  >
                    <span>Browse active listings</span>
                    <ArrowRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="flex min-h-11 items-center justify-between py-2 font-semibold text-ink-800 transition-colors hover:text-primary-700"
                  >
                    <span>Create a buyer or seller account</span>
                    <ArrowRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
