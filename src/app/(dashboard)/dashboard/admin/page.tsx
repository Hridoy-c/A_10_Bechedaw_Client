import type { Metadata } from "next";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { requireDashboardRole } from "@/lib/dashboard-session";

export const metadata: Metadata = {
  title: "Admin dashboard | Bechedaw.com",
  description: "The Bechedaw administration overview.",
};

export default async function AdminDashboardPage() {
  await requireDashboardRole("admin");
  return <DashboardOverview role="admin" />;
}
