import AboutView from "@/components/public/about/AboutView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn how Bechedaw.com makes buying and selling pre-owned goods simpler and more trustworthy with reviewed sellers and structured listings.",
};

export default function AboutPage() {
  return <AboutView />;
}
