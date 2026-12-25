import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { requireDashboardRole } from "@/lib/dashboard-session";

export const instant = false;

export const metadata: Metadata = {
  title: "Buyer dashboard | Bechedaw.com",
  description: "Your Bechedaw buying overview.",
};

export default async function BuyerDashboardPage() {
  await requireDashboardRole("buyer");
  return <DashboardOverview role="buyer" />;
}
