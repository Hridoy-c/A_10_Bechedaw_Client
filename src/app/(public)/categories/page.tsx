import CategoriesView from "@/components/public/categories/CategoriesView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories | Bechedaw.com",
  description:
    "Browse pre-owned electronics, furniture, bikes, books, and everyday items by category on Bechedaw.com.",
};

export default function CategoriesPage() {
  return <CategoriesView />;
}
