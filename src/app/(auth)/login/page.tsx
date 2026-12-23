import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/login/LoginForm";
import { safeInternalRedirect } from "@/lib/auth-redirect";
import { getSocialProviderAvailability } from "@/lib/social-auth";

export const metadata: Metadata = {
  title: "Sign in | Bechedaw.com",
  description: "Sign in to manage your Bechedaw.com listings and orders.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ callbackURL?: string | string[] }>;
}) {
  const params = (await searchParams) ?? {};
  const callbackURL = safeInternalRedirect(params.callbackURL);
  const providers = getSocialProviderAvailability();

  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      subtitle="Sign in to manage your listings, saved details, and orders."
      asideTitle="Buy and sell with confidence in your community."
      asideDescription="Pick up right where you left off — review active listings, check order updates, and keep your seller profile current."
    >
      <LoginForm providers={providers} callbackURL={callbackURL} />
    </AuthShell>
  );
}
