import CategoryShelvesSection from "@/components/public/home/CategoryShelvesSection";
import CuratedCollectionsSection from "@/components/public/home/CuratedCollectionsSection";
import FeaturedListingsSection from "@/components/public/home/FeaturedListingsSection";
import Hero from "@/components/public/home/Home";
import HomeFaqSection from "@/components/public/home/HomeFaqSection";
import MarketplaceStepsSection from "@/components/public/home/MarketplaceStepsSection";
import SellerBannerSection from "@/components/public/home/SellerBannerSection";
import TrustedSellersSection from "@/components/public/home/TrustedSellersSection";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <CategoryShelvesSection />
      <FeaturedListingsSection />
      <CuratedCollectionsSection />
      <TrustedSellersSection />
      <MarketplaceStepsSection />
      <HomeFaqSection />
      <SellerBannerSection />
    </main>
  );
}
