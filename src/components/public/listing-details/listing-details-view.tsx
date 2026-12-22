import Link from "next/link";
import { ChevronRight } from "lucide-react";

import ListingActions from "./listing-actions";
import ListingGallery from "./listing-gallery";
import ListingInfo from "./listing-info";
import ListingReviews from "./listing-reviews";
import ListingSpecs from "./listing-specs";
import ListingViewTracker from "./listing-view-tracker";
import RelatedListings from "./related-listings";
import SellerCard from "./seller-card";
import { StatusBanner } from "./listing-states";

import type { ListingDetail, RelatedListing } from "./types";

export default function ListingDetailsView({
  listing,
  related,
}: {
  listing: ListingDetail;
  related: RelatedListing[];
}) {
  const available = listing.status === "available";

  return (
    <main className="bg-ink-50/60">
      <ListingViewTracker listingId={listing.id} />
      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
            <li>
              <Link href="/" className="hover:text-primary-700">
                Home
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li>
              <Link href="/browse-listings" className="hover:text-primary-700">
                Browse listings
              </Link>
            </li>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <li
              className="max-w-[16rem] truncate font-medium text-ink-900"
              aria-current="page"
            >
              {listing.title}
            </li>
          </ol>
        </nav>

        <StatusBanner status={listing.status} />

        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
          <ListingGallery
            images={listing.images}
            title={listing.title}
            category={listing.category}
            status={listing.status}
          />

          <div className="space-y-5">
            <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6">
              <ListingInfo listing={listing} />
              <ListingActions
                listingId={listing.id}
                title={listing.title}
                available={available}
              />
            </section>
            <SellerCard seller={listing.seller} />
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section
            className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm sm:p-6"
            aria-labelledby="description-heading"
          >
            <h2
              id="description-heading"
              className="font-heading text-lg font-semibold text-ink-900"
            >
              About this item
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">
              {listing.description}
            </p>
          </section>

          <ListingSpecs specs={listing.specs} />
        </div>

        <ListingReviews reviews={listing.reviews} summary={listing.reviewSummary} />

        <RelatedListings items={related} category={listing.category} />
      </div>
    </main>
  );
}