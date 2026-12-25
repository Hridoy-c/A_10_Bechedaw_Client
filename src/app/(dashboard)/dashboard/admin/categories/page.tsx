import type { Metadata } from "next";
import { requireDashboardRole } from "@/lib/dashboard-session";
import ManageCategories from "@/components/dashboard/admin/manage-categories/manage-categories";

export const instant = false;

export const metadata: Metadata = {
  title: "Manage Categories | Bechedaw",
};

export default async function AdminCategoriesPage() {
  await requireDashboardRole("admin");

  return <ManageCategories />;
}
