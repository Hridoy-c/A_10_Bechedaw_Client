
import type { Metadata } from "next";
import { connection } from "next/server";

import AboutView from "@/components/public/about/AboutView";
import { getHomeData } from "@/lib/api/home";

export const instant = false

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn how Bechedaw.com makes buying and selling pre-owned goods simpler and more trustworthy with reviewed sellers and structured listings.",
};

export default async function AboutPage() {
  // Load live marketplace statistics after the request arrives.
  await connection();

  const { stats } = await getHomeData();

  return <AboutView stats={stats} />;
}
