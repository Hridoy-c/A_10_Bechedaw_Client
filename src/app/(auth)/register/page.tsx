import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/register/RegisterForm";
import { getSocialProviderAvailability } from "@/lib/social-auth";

export const instant = false;

export const metadata: Metadata = {
  title: "Create account | Bechedaw.com",
  description: "Create a Bechedaw.com account to buy or sell locally.",
};

export default function RegisterPage() {
  const providers = getSocialProviderAvailability();

  return (
    <AuthShell
      mode="register"
      title="Create your account"
      subtitle="Join Bechedaw to buy second-hand goods or start listing items."
      asideTitle="Set up your account in under a minute."
      asideDescription="Choose a buyer or seller account to browse verified local listings, place orders, or manage your storefront."
      maxWidthClass="max-w-[500px]"
    >
      <RegisterForm providers={providers} />
    </AuthShell>
  );
}
