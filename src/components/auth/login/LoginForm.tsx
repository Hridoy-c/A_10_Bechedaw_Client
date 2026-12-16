"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import Field from "../Field";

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

export default function LoginForm() {
  const [values, setValues] = useState<LoginValues>({
    email: "",
    password: "",
    remember: false,
  });
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [submitted, setSubmitted] = useState(false);
  const [previewDone, setPreviewDone] = useState(false);

  const errors = validateLogin(values);

  const handleBlur = (field: "email" | "password") => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ email: true, password: true });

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
            Form validation passed for <span className="font-semibold">{values.email.trim()}</span>.
            UI preview only — authentication backend is not connected yet.
          </p>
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
          setPreviewDone(false);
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
          setPreviewDone(false);
          setValues((prev) => ({ ...prev, password: e.target.value }));
        }}
        onBlur={() => handleBlur("password")}
        error={submitted || touched.password ? errors.password : undefined}
      />

      <div className="flex items-center justify-between pt-0.5">
        <label className="inline-flex min-h-6 cursor-pointer items-center gap-2.5 text-sm text-ink-700 select-none">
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
      </div>

      <button type="submit" className="btn-primary h-11 w-full rounded-xl text-base">
        Sign in
      </button>
    </form>
  );
}
