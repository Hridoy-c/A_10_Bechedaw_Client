import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { requireApprovedSeller } from "@/lib/dashboard-session";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller dashboard | Bechedaw.com",
  description: "Your Bechedaw selling overview.",
};

export default async function SellerDashboardPage() {
  await requireApprovedSeller();
  return <DashboardOverview role="seller" />;
}
