"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, ShoppingBag, Store } from "lucide-react";
import type { SocialProviderAvailability } from "@/lib/social-auth";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import Field from "../Field";
import SocialButtons from "../SocialButtons";

const ROLES = [
  {
    value: "user",
    title: "Buy",
    text: "Browse and buy straight away.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    title: "Sell",
    text: "Sign in now; listings open after admin approval.",
    icon: Store,
  },
] as const;

type RoleValue = "" | (typeof ROLES)[number]["value"];

type RegisterValues = {
  role: RoleValue;
  name: string;
  email: string;
  password: string;
  imageUrl: string;
};

type RegisterFieldName = "role" | "name" | "email" | "password" | "imageUrl";
type RegisterErrors = Partial<Record<RegisterFieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IMAGE_URL_PATTERN = /^https?:\/\/\S+$/i;

function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your full name.";
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as you@example.com.";
  }

  if (!values.password) {
    errors.password = "Create a password.";
  } else if (
    values.password.length < 6 ||
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password)
  ) {
    errors.password =
      "Use at least 6 characters with one uppercase and one lowercase letter.";
  }

  const imageUrl = values.imageUrl.trim();
  if (!imageUrl) {
    errors.imageUrl = "Enter a profile image URL.";
  } else if (!IMAGE_URL_PATTERN.test(imageUrl)) {
    errors.imageUrl = "Enter a valid image URL starting with http:// or https://";
  }

  if (!values.role) {
    errors.role = "Choose Buy or Sell to continue.";
  }

  return errors;
}

export default function RegisterForm({
  providers,
}: {
  providers: SocialProviderAvailability;
}) {
  const [values, setValues] = useState<RegisterValues>({
    role: "",
    name: "",
    email: "",
    password: "",
    imageUrl: "",
  });
  const [touched, setTouched] = useState<Partial<Record<RegisterFieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const router = useRouter();

  const errors = validateRegister(values);
  const hasValidPassword =
    values.password.length >= 6 &&
    /[A-Z]/.test(values.password) &&
    /[a-z]/.test(values.password);
  const showImagePreview = IMAGE_URL_PATTERN.test(values.imageUrl.trim());
  const updateField = (field: RegisterFieldName, value: string) => {
    setFormError(null);
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const markTouched = (field: RegisterFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const visibleError = (field: RegisterFieldName) =>
    submitted || touched[field] ? errors[field] : undefined;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({
      role: true,
      name: true,
      email: true,
      password: true,
      imageUrl: true,
    });

    if (Object.keys(errors).length > 0) return;

    setFormError(null);
    setPending(true);

    try {
      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        image: values.imageUrl.trim(),
        role: values.role,
      });

      if (error) {
        setFormError(error.message ?? "Could not create your account.");
        setPending(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setFormError("Could not reach the server. Please try again.");
      setPending(false);
    }
  };

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-5">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        <fieldset
          className="space-y-2"
          aria-describedby={visibleError("role") ? "role-error" : undefined}
        >
          <legend className="text-sm font-semibold text-ink-800">
            How will you use Bechedaw?
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map(({ value, title, text, icon: Icon }) => {
              const selected = values.role === value;

              return (
                <label
                  key={value}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-700",
                    selected
                      ? "border-primary-700 bg-primary-50/70 ring-1 ring-primary-700"
                      : "border-ink-200 hover:border-ink-300",
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={selected}
                    onChange={() => {
                      setFormError(null);
                      setValues((prev) => ({ ...prev, role: value }));
                      markTouched("role");
                    }}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      selected
                        ? "bg-primary-700 text-white"
                        : "bg-ink-50 text-ink-600",
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-ink-900">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-ink-600">
                      {text}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {visibleError("role") && (
            <p
              id="role-error"
              role="alert"
              className="flex items-start gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              {visibleError("role")}
            </p>
          )}
        </fieldset>

        <Field
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Your full name"
          value={values.name}
          onChange={(e) => updateField("name", e.target.value)}
          onBlur={() => markTouched("name")}
          error={visibleError("name")}
        />

        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => updateField("email", e.target.value)}
          onBlur={() => markTouched("email")}
          error={visibleError("email")}
        />

        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={values.password}
          onChange={(e) => updateField("password", e.target.value)}
          onBlur={() => markTouched("password")}
          error={visibleError("password")}
        />

        <p
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium",
            hasValidPassword ? "text-primary-700" : "text-ink-500",
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Use at least 6 characters, including one uppercase and one lowercase
            letter.
          </span>
        </p>

        <div className="space-y-1.5">
          <Field
            label="Profile image"
            name="imageUrl"
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder="https://example.com/your-photo.jpg"
            value={values.imageUrl}
            onChange={(e) => updateField("imageUrl", e.target.value)}
            onBlur={() => markTouched("imageUrl")}
            hint="Paste a direct link to your profile photo."
            error={visibleError("imageUrl")}
          />
          {showImagePreview && (
            <div className="flex items-center gap-3 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={values.imageUrl.trim()}
                alt="Profile image preview"
                className="h-12 w-12 rounded-full border border-ink-200 object-cover"
              />
              <span className="text-xs text-ink-500">
                Preview of your profile photo.
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="btn-primary h-11 w-full rounded-xl text-base disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Creating account…"
            : values.role === "seller"
              ? "Create seller account"
              : "Create account"}
        </button>
      </form>

      <SocialButtons providers={providers} />
    </>
  );
}