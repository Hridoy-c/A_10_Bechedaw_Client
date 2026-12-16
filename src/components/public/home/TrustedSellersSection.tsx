import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import { SELLER_HIGHLIGHTS } from "@/lib/data/home";
import { cn } from "@/lib/utils";

export default function TrustedSellersSection() {
  return (
    <section
      aria-labelledby="trusted-sellers-heading"
      className="border-b border-ink-100 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-[85vw]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="trusted-sellers-heading"
              className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl"
            >
              Verified community sellers
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Sample seller profiles backed by completed orders and buyer
              reviews.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span>Apply as a seller</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {SELLER_HIGHLIGHTS.map((seller) => (
            <div
              key={seller.id}
              className="flex flex-col justify-between rounded-2xl border border-ink-200 bg-white p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-extrabold",
                      seller.accentClass,
                    )}
                    aria-hidden="true"
                  >
                    {seller.initials}
                  </span>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-bold text-ink-900">
                        {seller.name}
                      </h3>
                      <BadgeCheck
                        className="h-4 w-4 shrink-0 text-primary-700"
                        aria-label="Verified seller"
                      />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{seller.city}</span>
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1 rounded-full bg-secondary-50 px-2.5 py-1 text-xs font-bold tabular-nums text-ink-900 ring-1 ring-secondary-200">
                  <Star
                    className="h-3.5 w-3.5 fill-secondary-400 text-secondary-500"
                    aria-hidden="true"
                  />
                  <span>{seller.rating}</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-ink-50/80 p-3 text-xs">
                <div>
                  <p className="text-ink-500">Focus</p>
                  <p className="mt-0.5 truncate font-semibold text-ink-900">
                    {seller.specialty}
                  </p>
                </div>
                <div>
                  <p className="text-ink-500">Activity</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-ink-900">
                    {seller.activeListings} listings · {seller.reviewCount} reviews
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
