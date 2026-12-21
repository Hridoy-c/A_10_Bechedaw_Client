
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import Field from "../Field";

function validatePassword(password: string): string | null {
  if (password.length < 6 || password.length > 128) {
    return "Password must be between 6 and 128 characters.";
  }

  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return "Password must contain uppercase and lowercase letters.";
  }

  return null;
}

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("Your reset link is invalid or missing. Please request a new one.");
      return;
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);

    try {
      const { error: resetError } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (resetError) {
        setError(
          resetError.message ??
            "The reset link is invalid or expired. Please request a new one.",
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
        <div className="space-y-4">
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-4"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
              <div>
                <p className="font-semibold text-green-900">
                  Password updated successfully
                </p>
                <p className="mt-1 text-sm text-green-800">
                  You can now sign in using your new password.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push("/login")}
            className="btn-primary h-10 w-full rounded-xl text-sm font-semibold"
          >
            Continue to sign in
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-ink-600">
            Choose a new password for your Bechedaw.com account.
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

          <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
            <Field
              label="New password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter new password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              hint="6-128 characters, with at least one uppercase and one lowercase letter."
            />

            <Field
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setError("");
              }}
            />

            <button
              type="submit"
              disabled={pending || !token}
              className="btn-primary h-10 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Updating password..." : "Reset password"}
            </button>
          </form>

          {!token && (
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Request a new reset link
            </Link>
          )}
        </>
      )}
    </div>
  );
}
