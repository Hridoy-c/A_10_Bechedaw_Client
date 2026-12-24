import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  CircleSlash,
  ImageOff,
  Lock,
  MapPin,
  ShieldCheck,
  Store,
  UserX,
} from "lucide-react";

import {
  CONDITION_STYLES,
  formatPrice,
} from "@/components/public/listing-details/format";
import type { ListingDetail } from "@/components/public/listing-details/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import CheckoutForm from "./checkout-form";

type Props = {
  listing: ListingDetail;
  buyer: { id: string; name: string; email: string };
};

function Blocked({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof CircleSlash;
  title: string;
  text: string;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-ink-100 bg-white px-6 py-14 text-center shadow-sm">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-50 text-secondary-700">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <h1 className="mt-4 font-heading text-xl font-semibold text-ink-900">
        {title}
      </h1>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-500">
        {text}
      </p>
      <Button
        render={<Link href="/browse-listings" />}
        className="mt-6 bg-primary-700 text-white hover:bg-primary-900"
      >
        Browse listings
      </Button>
    </div>
  );
}

export default function CheckoutView({ listing, buyer }: Props) {
  const isOwn = listing.seller.id === buyer.id;
  const available = listing.status === "available";

  // The project has no delivery-charge source yet. Set a number here once it does.
  const deliveryCharge: number | null = null;
  const total = listing.price + (deliveryCharge ?? 0);
  const image = listing.images[0];

  return (
    <main className="bg-ink-50/60">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
            <li>
              <Link href="/browse-listings" className="hover:text-primary-700">
                Browse listings
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li className="max-w-[14rem] truncate">
              <Link
                href={`/browse-listings/${listing.id}`}
                className="hover:text-primary-700"
              >
                {listing.title}
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li className="font-medium text-ink-900" aria-current="page">
              Checkout
            </li>
          </ol>
        </nav>

        {isOwn ? (
          <Blocked
            icon={UserX}
            title="This is your own listing"
            text="You can't buy an item you are selling. Browse other listings instead."
          />
        ) : !available ? (
          <Blocked
            icon={CircleSlash}
            title={
              listing.status === "sold"
                ? "This item has been sold"
                : "This item is unavailable"
            }
            text="This listing can no longer be purchased. Take a look at similar items."
          />
        ) : (
          <>
            <header className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-heading text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
                  Checkout
                </h1>
                <p className="mt-1 text-sm text-ink-500">
                  Confirm your delivery details and choose how to pay.
                </p>
              </div>
              <Button
                render={<Link href={`/browse-listings/${listing.id}`} />}
                variant="outline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Back to product
              </Button>
            </header>

            <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
              <CheckoutForm
                listingId={listing.id}
                total={total}
                defaultName={buyer.name}
                defaultEmail={buyer.email}
              />

              {/* On mobile the summary shows first; on desktop it is the right column. */}
              <aside className="order-first min-w-0 space-y-4 lg:sticky lg:top-24 lg:order-none">
                <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="font-heading text-lg font-semibold text-ink-900">
                    Order summary
                  </h2>

                  <div className="mt-4 flex gap-4">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-50">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={listing.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageOff
                          className="h-6 w-6 text-ink-300"
                          aria-hidden
                        />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink-900">
                        {listing.title}
                      </h3>
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          CONDITION_STYLES[listing.condition] ??
                            "bg-ink-700 text-white",
                        )}
                      >
                        {listing.condition}
                      </span>
                      <p className="flex items-center gap-1.5 text-xs text-ink-600">
                        <Store
                          className="h-3.5 w-3.5 shrink-0 text-primary-600"
                          aria-hidden
                        />
                        <span className="truncate">{listing.seller.name}</span>
                      </p>
                      {listing.location && (
                        <p className="flex items-center gap-1.5 text-xs text-ink-500">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden
                          />
                          <span className="truncate">{listing.location}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <dl className="mt-5 space-y-2.5 border-t border-ink-100 pt-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-600">Item price</dt>
                      <dd className="font-medium text-ink-900">
                        {formatPrice(listing.price)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-600">Delivery charge</dt>
                      <dd className="text-right font-medium text-ink-900">
                        {deliveryCharge === null ? (
                          <span className="text-xs font-normal text-ink-500">
                            Calculated at confirmation
                          </span>
                        ) : (
                          formatPrice(deliveryCharge)
                        )}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 border-t border-ink-100 pt-3">
                      <dt className="font-semibold text-ink-900">
                        Total (BDT)
                      </dt>
                      <dd className="font-heading text-xl font-bold text-primary-900">
                        {formatPrice(total)}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section
                  aria-label="Secure checkout"
                  className="rounded-2xl border border-primary-100 bg-primary-50 p-5 text-sm text-ink-700"
                >
                  <p className="flex items-center gap-2 font-semibold text-primary-900">
                    <ShieldCheck className="h-4 w-4" aria-hidden />
                    Secure checkout
                  </p>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed">
                    <li className="flex items-start gap-2">
                      <Lock
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-700"
                        aria-hidden
                      />
                      Online payments are handled by Stripe, not stored on
                      Bechedaw.com.
                    </li>
                    <li className="flex items-start gap-2">
                      <Lock
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-700"
                        aria-hidden
                      />
                      Your delivery details are used only to deliver this order.
                    </li>
                    <li className="flex items-start gap-2">
                      <Lock
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-700"
                        aria-hidden
                      />
                      Review everything before you place the order.
                    </li>
                  </ul>
                </section>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  );
}