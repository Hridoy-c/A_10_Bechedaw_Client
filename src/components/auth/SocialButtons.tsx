"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { SocialProviderAvailability } from "@/lib/social-auth";

type Provider = "google";

type SocialButtonsProps = {
  providers: SocialProviderAvailability;
  className?: string;
  /** Where to land after a successful sign-in. */
  callbackURL?: string;
  /** Where to land when a brand-new user signs up via a provider. */
  newUserCallbackURL?: string;
};

const buttonClass =
  "flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-3 text-sm font-semibold text-ink-700 shadow-xs transition-colors hover:border-primary-700 hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-ink-200 disabled:hover:text-ink-700";

const LABELS: Record<Provider, string> = {
  google: "Continue with Google",
};

const ENV_HINT: Record<Provider, string> = {
  google: "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable this option",
};

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.28-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 shrink-0 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Sign-in was cancelled.",
  unable_to_create_user: "Could not create your account from that social login.",
  unable_to_link_account:
    "We could not connect this social account. Sign in with your email and password instead.",
  account_not_linked:
    "An account with this email already exists. Verify your email first, then try again.",
  email_not_found:
    "Your Google account did not share a verified email address. Please sign up with email and password.",
  state_mismatch: "Your sign-in session expired. Please try again.",
  invalid_callback_request: "Social sign-in callback could not be verified. Check your OAuth callback URL.",
};

export default function SocialButtons({
  providers,
  className = "mt-4",
  callbackURL = "/",
  newUserCallbackURL,
}: SocialButtonsProps) {
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const url = new URL(window.location.href);
      const code = url.searchParams.get("error");
      if (!code) return;
      const description = url.searchParams.get("error_description");
      const msg =
        OAUTH_ERROR_MESSAGES[code] ??
        description ??
        `Social sign-in failed (${code}). Please try again.`;
      setError(msg);
      toast.error(msg);

      url.searchParams.delete("error");
      url.searchParams.delete("error_description");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignIn(provider: Provider) {
    if (pending) return;
    setError(null);
    setPending(provider);

    try {
      // On success Better Auth redirects the browser to the provider,
      // so we intentionally keep the pending state until navigation.
      const { error: authError } = await authClient.signIn.social({
        provider,
        callbackURL,
        newUserCallbackURL,
        errorCallbackURL: window.location.pathname,
      });

      if (authError) {
        const msg =
          authError.message ??
          "Could not start Google sign-in. Please try again.";
        setError(msg);
        toast.error(msg);
        setPending(null);
      }
    } catch {
      const msg = "Could not reach the server. Please try again.";
      setError(msg);
      toast.error(msg);
      setPending(null);
    }
  }

  const enabled = providers.google;
  const isPending = pending === "google";

  return (
    <div className={className}>
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-ink-200" />
        <span className="text-xs text-ink-500">or</span>
        <span className="h-px flex-1 bg-ink-200" />
      </div>

      <div className="mt-3">
        <button
          type="button"
          disabled={!enabled || pending !== null}
          onClick={() => handleSignIn("google")}
          data-provider="google"
          aria-busy={isPending}
          aria-label={
            enabled
              ? LABELS.google
              : `${LABELS.google}, not configured`
          }
          title={enabled ? undefined : ENV_HINT.google}
          className={buttonClass}
        >
          {isPending ? <Spinner /> : <GoogleMark />}
          {LABELS.google}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs leading-relaxed text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
