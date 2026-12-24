import { Suspense } from 'react'
import { connection } from 'next/server'

import CategoryShelvesSection from '@/components/public/home/CategoryShelvesSection'
import CuratedCollectionsSection from '@/components/public/home/CuratedCollectionsSection'
import FeaturedListingsSection from '@/components/public/home/FeaturedListingsSection'
import Hero from '@/components/public/home/Home'
import HomeFaqSection from '@/components/public/home/HomeFaqSection'
import MarketplaceStepsSection from '@/components/public/home/MarketplaceStepsSection'
import SellerBannerSection from '@/components/public/home/SellerBannerSection'
import TestimonialsSection from '@/components/public/home/TestimonialsSection'
import TrustedSellersSection from '@/components/public/home/TrustedSellersSection'
import { getHomeData } from '@/lib/api/home'
import HomeSkeleton from '@/components/public/home/HomeSkeleton'

export const metadata = {
  title: 'Bechedaw.com | Buy and sell pre-owned goods in Bangladesh',
  description:
    'Find quality second-hand electronics, furniture, bikes and more from reviewed sellers, with secure online payment.',
}

async function HomeContent() {
  await connection()
  const data = await getHomeData()

  return (
    <>
      <Hero data={data} />
      <CategoryShelvesSection categories={data.categories} />
      <FeaturedListingsSection listings={data.recent} />
      <CuratedCollectionsSection popular={data.popular} budget={data.budget} />
      <TrustedSellersSection sellers={data.sellers} />
      <TestimonialsSection testimonials={data.testimonials ?? []} />
      <MarketplaceStepsSection />
      <HomeFaqSection />
      <SellerBannerSection />
    </>
  )
}

export default function HomePage() {
  return (
    <main>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  )
}