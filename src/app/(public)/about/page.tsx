import AboutView from "@/components/public/about/AboutView";
import { getHomeData } from "@/lib/api/home";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn how Bechedaw.com makes buying and selling pre-owned goods simpler and more trustworthy with reviewed sellers and structured listings.",
};

export default async function AboutPage() {
  // Real marketplace numbers; falls back to empty data (stats hidden) if the API is down.
  const { stats } = await getHomeData();

  return <AboutView stats={stats} />;
}