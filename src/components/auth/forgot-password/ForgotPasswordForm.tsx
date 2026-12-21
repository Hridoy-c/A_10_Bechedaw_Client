
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import Field from "../Field";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim();

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSuccess(false);
    setPending(true);

    try {
      const { error: requestError } =
        await authClient.requestPasswordReset({
          email: normalizedEmail,
          redirectTo: `${window.location.origin}/reset-password`,
        });

      if (requestError) {
        setError(
          requestError.message ??
            "Unable to send the reset email. Please try again.",
        );
        return;
      }

      setSuccess(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mt-6 space-y-4">
      {success ? (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
            <div>
              <p className="font-semibold text-green-900">
                Check your email
              </p>
              <p className="mt-1 text-sm leading-relaxed text-green-800">
                If an account exists for {email.trim()}, a password reset
                link has been sent. Check your inbox and spam folder.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-ink-600">
            Enter the email address associated with your account. We will
            send you a link to reset your password.
          </p>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <Field
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
            />

            <button
              type="submit"
              disabled={pending}
              className="btn-primary h-10 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Sending reset link..." : "Send reset link"}
            </button>
          </form>
        </>
      )}

      <Link
        href="/login"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to sign in
      </Link>
    </div>
  );
}
