"use client";

import { toast } from "sonner";
import { Heart, MessageCircle, Share2, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";

type Props = { listingId: string; title: string; available: boolean };

export default function ListingActions({ listingId, title, available }: Props) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(listingId);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied", {
        description: "Share it with anyone you like.",
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not share this listing.");
    }
  };

  return (
    <div className="mt-6 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          disabled={!available}
          onClick={() =>
            toast.info("Checkout is coming soon.", { description: title })
          }
          className="h-12 rounded-xl bg-primary-700 text-base font-semibold text-white hover:bg-primary-900"
        >
          <ShoppingBag className="h-5 w-5" aria-hidden />
          Buy now
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!available}
          onClick={() =>
            toast.info("Messaging the seller is coming soon.", {
              description: title,
            })
          }
          className="h-12 rounded-xl border-primary-700 text-base font-semibold text-primary-700 hover:bg-primary-50"
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          Contact seller
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => toggle(listingId, title)}
          aria-pressed={saved}
          className="h-11 rounded-xl"
        >
          <Heart
            className={cn("h-4 w-4", saved && "fill-rose-500 text-rose-500")}
            aria-hidden
          />
          {saved ? "Remove from wishlist" : "Add to wishlist"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={share}
          className="h-11 rounded-xl"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Share
        </Button>
      </div>

      {!available && (
        <p className="text-center text-xs text-ink-500">
          Buying and messaging are disabled for this listing.
        </p>
      )}
    </div>
  );
}
