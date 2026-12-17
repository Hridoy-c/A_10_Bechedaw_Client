import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Seller dashboard | Bechedaw.com",
  description: "Your Bechedaw selling overview.",
};

export default function SellerDashboardPage() {
  return <DashboardOverview role="seller" />;
}
