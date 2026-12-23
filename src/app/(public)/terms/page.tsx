import type { Metadata } from "next";

import TermsView from "@/components/public/terms/TermsView";

export const metadata: Metadata = {
  title: "Terms & Conditions | Bechedaw.com",
  description:
    "Read the Bechedaw.com terms covering accounts, seller verification, listings, payments, orders, reviews and account enforcement.",
};

export default function TermsPage() {
  return <TermsView />;
}
