"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function VerifyEmailButton({ email }: { email: string }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (!email) {
      setMessage("Enter your email first.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/",
    });

    setMessage(
      error
        ? "Could not send the email. Please try again."
        : "Check your inbox for the verification link.",
    );
    setLoading(false);
  }

  return (
    <div className="mt-3 text-center">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="text-sm font-semibold text-primary-700 hover:underline disabled:opacity-60"
      >
        {loading ? "Sending..." : "Verify email"}
      </button>
      {message && <p className="mt-1 text-xs text-ink-600">{message}</p>}
    </div>
  );
}