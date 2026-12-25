"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { SocialProviderAvailability } from "@/lib/social-auth";

type Provider = "google" | "github";

type SocialButtonsProps = {
  providers: SocialProviderAvailability;
  className?: string;
  /** Where to land after a successful sign-in. */
  callbackURL?: string;
  /** Where to land when a brand-new user signs up via a provider. */
  newUserCallbackURL?: string;
};

const buttonClass =
  "flex h-10 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-3 text-sm font-semibold text-ink-700 shadow-xs transition-colors hover:border-primary-700 hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-ink-200 disabled:hover:text-ink-700";

const LABELS: Record<Provider, string> = {
  google: "Google",
  github: "GitHub",
};

const ENV_HINT: Record<Provider, string> = {
  google: "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable this option",
  github: "Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to enable this option",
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

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.6-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.56 22.29 24 17.8 24 12.5 24 5.87 18.63.5 12 .5z" />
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
  email_not_found:
    "Your GitHub account did not share a verified email address. Make an email public or verified on GitHub, or sign up with email and password.",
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
      const params = new URLSearchParams(window.location.search);
      const code = params.get("error");
      if (!code) return;
      const description = params.get("error_description");
      const msg =
        OAUTH_ERROR_MESSAGES[code] ??
        description ??
        `Social sign-in failed (${code}). Please try again.`;
      setError(msg);
      toast.error(msg);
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
          `Could not start ${LABELS[provider]} sign-in. Please try again.`;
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

  const providerList: { id: Provider; Mark: () => React.JSX.Element }[] = [
    { id: "google", Mark: GoogleMark },
    { id: "github", Mark: GitHubMark },
  ];

  return (
    <div className={className}>
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-ink-200" />
        <span className="text-xs text-ink-500">or continue with</span>
        <span className="h-px flex-1 bg-ink-200" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {providerList.map(({ id, Mark }) => {
          const enabled = providers[id];
          const isPending = pending === id;

          return (
            <button
              key={id}
              type="button"
              disabled={!enabled || pending !== null}
              onClick={() => handleSignIn(id)}
              data-provider={id}
              aria-busy={isPending}
              aria-label={
                enabled
                  ? `Continue with ${LABELS[id]}`
                  : `Continue with ${LABELS[id]}, not configured`
              }
              title={enabled ? undefined : ENV_HINT[id]}
              className={buttonClass}
            >
              {isPending ? <Spinner /> : <Mark />}
              {LABELS[id]}
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs leading-relaxed text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}