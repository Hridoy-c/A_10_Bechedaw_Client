/** Canonical public details route for a listing card. */
export function listingDetailsHref(id: number | string): string {
  return `/browse-listings/${encodeURIComponent(String(id))}`
}
