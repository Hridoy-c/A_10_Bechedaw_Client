import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Buyer dashboard | Bechedaw.com",
  description: "Your Bechedaw buying overview.",
};

export default function BuyerDashboardPage() {
  return <DashboardOverview role="buyer" />;
}
