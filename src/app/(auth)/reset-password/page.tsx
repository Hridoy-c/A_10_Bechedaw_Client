
import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import ResetPasswordForm from "@/components/auth/reset-password/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password | Bechedaw.com",
  description: "Create a new password for your Bechedaw.com account.",
};

function ResetPasswordFallback() {
  return (
    <div className="mt-6 h-40 animate-pulse rounded-xl bg-ink-100" />
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      mode="reset"
      title="Create a new password"
      subtitle="Choose a strong password to secure your account."
      asideTitle="A secure account starts with a strong password."
      asideDescription="Your account helps you manage listings, orders, and your marketplace activity safely."
    >
      <Suspense fallback={<ResetPasswordFallback />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
