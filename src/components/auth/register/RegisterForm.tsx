"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ShoppingBag, Store } from "lucide-react";
import Field from "../Field";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    value: "user",
    title: "I want to buy",
    text: "Browse listings and place orders.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    title: "I want to sell",
    text: "Post listings after seller verification.",
    icon: Store,
  },
] as const;

type RoleValue = (typeof ROLES)[number]["value"];

type RegisterValues = {
  role: RoleValue;
  name: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type RegisterFieldName = "name" | "phone" | "email" | "password" | "confirmPassword";
type RegisterErrors = Partial<Record<RegisterFieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(\+?\d{10,15}|01\d{9})$/;

function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your full name.";
  }

  const normalizedPhone = values.phone.replace(/[\s-]/g, "");
  if (!normalizedPhone) {
    errors.phone = "Enter your phone number.";
  } else if (!PHONE_PATTERN.test(normalizedPhone)) {
    errors.phone = "Enter a valid phone number, such as 01XXXXXXXXX.";
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as you@example.com.";
  }

  if (!values.password) {
    errors.password = "Create a password.";
  } else if (values.password.length < 8) {
    errors.password = "Use at least 8 characters for your password.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export default function RegisterForm() {
  const [values, setValues] = useState<RegisterValues>({
    role: "user",
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState<Partial<Record<RegisterFieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [previewDone, setPreviewDone] = useState(false);

  const errors = validateRegister(values);
  const hasMinLength = values.password.length >= 8;

  const updateField = (field: RegisterFieldName, value: string) => {
    setPreviewDone(false);
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const markTouched = (field: RegisterFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const visibleError = (field: RegisterFieldName) =>
    submitted || touched[field] ? errors[field] : undefined;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({
      name: true,
      phone: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.keys(errors).length > 0) {
      setPreviewDone(false);
      return;
    }

    setPreviewDone(true);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-7 space-y-5">
      {previewDone && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-3 text-sm text-primary-900"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-primary-700"
            aria-hidden="true"
          />
          <p>
            Account details look ready for{" "}
            <span className="font-semibold">{values.name.trim()}</span> ({values.role}).
            UI preview only — registration backend is not connected yet.
          </p>
        </div>
      )}

      <fieldset className="space-y-2">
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
                    setPreviewDone(false);
                    setValues((prev) => ({ ...prev, role: value }));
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
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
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
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          value={values.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          onBlur={() => markTouched("phone")}
          error={visibleError("phone")}
        />
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          placeholder="Minimum 8 characters"
          value={values.password}
          onChange={(e) => updateField("password", e.target.value)}
          onBlur={() => markTouched("password")}
          error={visibleError("password")}
        />
        <Field
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter password"
          value={values.confirmPassword}
          onChange={(e) => updateField("confirmPassword", e.target.value)}
          onBlur={() => markTouched("confirmPassword")}
          error={visibleError("confirmPassword")}
        />
      </div>

      <p
        className={cn(
          "flex items-center gap-1.5 text-xs font-medium",
          hasMinLength ? "text-primary-700" : "text-ink-500",
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Password must be at least 8 characters.</span>
      </p>

      <button type="submit" className="btn-primary h-11 w-full rounded-xl text-base">
        {values.role === "seller" ? "Create seller account" : "Create account"}
      </button>
    </form>
  );
}
