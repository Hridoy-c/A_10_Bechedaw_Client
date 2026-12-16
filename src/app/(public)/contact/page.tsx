import ContactView from "@/components/public/contact/ContactView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | Bechedaw.com",
  description:
    "Contact Bechedaw.com support for questions about listings, seller verification, or marketplace orders.",
};

export default function ContactPage() {
  return <ContactView />;
}
