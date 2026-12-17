import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Admin dashboard | Bechedaw.com",
  description: "The Bechedaw administration overview.",
};

export default function AdminDashboardPage() {
  return <DashboardOverview role="admin" />;
}
