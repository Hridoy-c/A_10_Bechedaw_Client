import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SellerBannerSection() {
  return (
    <section aria-labelledby="home-cta-heading" className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[85vw]">
        <div className="relative overflow-hidden rounded-2xl bg-primary-900 p-7 text-white sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:22px_22px]"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2
                id="home-cta-heading"
                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              >
                Ready to pass something on?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-primary-100/90 sm:text-base">
                Create a seller account in minutes, publish clean listings, and
                manage your orders from one dashboard.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/browse-listings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-white/25 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white",
                )}
              >
                Explore listings
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 rounded-xl bg-secondary-300 px-6 text-sm font-bold text-ink-900 hover:bg-secondary-200",
                )}
              >
                <span>Start selling</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
