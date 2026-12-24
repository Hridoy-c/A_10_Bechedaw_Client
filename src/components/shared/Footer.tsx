import Link from "next/link";
import { Tag } from "lucide-react";

import NewsletterForm from "@/components/shared/newsletter-form";

const FOOTER_GROUPS = [
  {
    heading: "Marketplace",
    links: [
      { href: "/browse-listings", label: "Browse listings" },
      { href: "/categories", label: "Categories" },
      { href: "/categories/phones", label: "Phones" },
      { href: "/categories/furniture", label: "Furniture" },
    ],
  },
  {
    heading: "Account",
    links: [
      { href: "/become-seller", label: "Start selling" },
      { href: "/login", label: "Sign in" },
      { href: "/register", label: "Create account" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
] as const;

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-ink-800 bg-ink-900 text-ink-100">
      <div className="mx-auto w-full max-w-[85vw] py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary-300"
              aria-label="Bechedaw.com home"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-white">
                <Tag className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Bechedaw<span className="text-secondary-300">.com</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">
              Buy and sell pre-owned electronics, furniture, bikes, and everyday
              goods with verified local sellers.
            </p>
          </div>

          {/* Navigation columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
          >
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading}>
                <p className="text-sm font-bold text-white">{group.heading}</p>
                <ul className="mt-3.5 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.heading}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="text-sm text-ink-300 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <section
          aria-labelledby="footer-newsletter-heading"
          className="mt-10 grid gap-5 border-t border-ink-800 pt-8 lg:grid-cols-12 lg:items-start"
        >
          <div className="lg:col-span-5">
            <h2
              id="footer-newsletter-heading"
              className="text-base font-bold text-white"
            >
              Marketplace updates
            </h2>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-300">
              Subscribe to hear about new listings and marketplace news. The
              form validates your email in the browser only.
            </p>
          </div>
          <div className="lg:col-span-7">
            <NewsletterForm />
          </div>
        </section>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-ink-800 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center">
          <p>Copyright 2026 Bechedaw.com. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/about"
              className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
            >
              Contact
            </Link>
            <Link
              href="/terms"
              className="hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-300"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
