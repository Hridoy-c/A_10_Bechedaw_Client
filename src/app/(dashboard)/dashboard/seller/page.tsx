import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { requireDashboardRole } from "@/lib/dashboard-session";

export const metadata: Metadata = {
  title: "Seller dashboard | Bechedaw.com",
  description: "Your Bechedaw selling overview.",
};

export default async function SellerDashboardPage() {
  await requireDashboardRole("seller");
  return <DashboardOverview role="seller" />;
}
