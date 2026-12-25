"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";
import { clearAuthToken } from "@/lib/api/client";
import { authClient } from "@/lib/auth-client";
import type { SocialProviderAvailability } from "@/lib/social-auth";
import Field from "../Field";
import SocialButtons from "../SocialButtons";
import VerifyEmailButton from "../VerifyEmailButton";

type LoginValues = {
  email: string;
  password: string;
  remember: boolean;
};

type LoginErrors = Partial<Record<"email" | "password", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as you@example.com.";
  }

  if (!values.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export default function LoginForm({
  providers,
  callbackURL = "/",
}: {
  providers: SocialProviderAvailability;
  callbackURL?: string;
}) {
  const [values, setValues] = useState<LoginValues>({
    email: "",
    password: "",
    remember: false,
  });
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();

  const errors = validateLogin(values);

  const handleBlur = (field: "email" | "password") => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ email: true, password: true });

    if (Object.keys(errors).length > 0) return;

    setFormError(null);
    setPending(true);

    try {
      const { error } = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
        rememberMe: values.remember,
      });

      if (error) {
        const msg = error.message ?? "Invalid email or password.";
        setFormError(msg);
        toast.error(msg);
        setPending(false);
        return;
      }

      clearAuthToken();
      toast.success("Signed in successfully.");
      router.push(callbackURL);
      router.refresh();
    } catch {
      const msg = "Could not reach the server. Please try again.";
      setFormError(msg);
      toast.error(msg);
      setPending(false);
    }
  };

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => {
            setFormError(null);
            setValues((prev) => ({ ...prev, email: e.target.value }));
          }}
          onBlur={() => handleBlur("email")}
          error={submitted || touched.email ? errors.email : undefined}
        />

        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={values.password}
          onChange={(e) => {
            setFormError(null);
            setValues((prev) => ({ ...prev, password: e.target.value }));
          }}
          onBlur={() => handleBlur("password")}
          error={submitted || touched.password ? errors.password : undefined}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-700 select-none">
            <input
              type="checkbox"
              name="remember"
              checked={values.remember}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, remember: e.target.checked }))
              }
              className="h-4 w-4 rounded border-ink-300 accent-primary-700"
            />
            <span>Keep me signed in</span>
          </label>
          <Link
            href="/forgot-password"
            className="rounded text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="btn-primary h-10 w-full rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <SocialButtons providers={providers} callbackURL={callbackURL} />

      {EMAIL_PATTERN.test(values.email.trim()) && (
        <VerifyEmailButton email={values.email.trim()} />
      )}
    </>
  );
}