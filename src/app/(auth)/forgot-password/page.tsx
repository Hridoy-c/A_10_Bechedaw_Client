
import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import ForgotPasswordForm from "@/components/auth/forgot-password/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password | Bechedaw.com",
  description: "Reset your Bechedaw.com account password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      mode="forgot"
      title="Forgot your password?"
      subtitle="No worries. Enter your email and we'll send you a password reset link."
      asideTitle="Your marketplace account is worth protecting."
      asideDescription="Reset your password securely and get back to buying and selling in your community."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
