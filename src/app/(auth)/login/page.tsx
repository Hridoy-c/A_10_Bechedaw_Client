import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/login/LoginForm";
import { safeInternalRedirect } from "@/lib/auth-redirect";
import { getSocialProviderAvailability } from "@/lib/social-auth";

export const metadata: Metadata = {
  title: "Sign in | Bechedaw.com",
  description: "Sign in to manage your Bechedaw.com listings and orders.",
};

type SearchParams = Promise<{ callbackURL?: string | string[] }>;

export default function LoginPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      subtitle="Sign in to manage your listings, saved details, and orders."
      asideTitle="Buy and sell with confidence in your community."
      asideDescription="Pick up right where you left off — review active listings, check order updates, and keep your seller profile current."
    >
      <Suspense fallback={<p>Loading sign-in form...</p>}>
        <LoginFormContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function LoginFormContent({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const callbackURL = safeInternalRedirect(params.callbackURL);
  const providers = getSocialProviderAvailability();

  return <LoginForm providers={providers} callbackURL={callbackURL} />;
}