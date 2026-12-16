"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { HOME_FAQS } from "@/lib/data/home";
import { cn } from "@/lib/utils";

export default function HomeFaqSection() {
  const [openId, setOpenId] = useState<string>(HOME_FAQS[0]?.id ?? "");

  return (
    <section
      aria-labelledby="home-faq-heading"
      className="border-b border-ink-100 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto grid w-full max-w-[85vw] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h2
            id="home-faq-heading"
            className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
          >
            Common questions
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-600">
            Quick answers on seller checks, listing condition labels, and order
            tracking.
          </p>

          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>Still have questions? Contact us</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-white lg:col-span-7">
          {HOME_FAQS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            const buttonId = `${item.id}-button`;

            return (
              <div key={item.id} className="px-5 sm:px-6">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-sm font-bold text-ink-900 transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-ink-500 transition-transform duration-150",
                        isOpen && "rotate-180 text-primary-700",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 text-sm leading-relaxed text-ink-600"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
