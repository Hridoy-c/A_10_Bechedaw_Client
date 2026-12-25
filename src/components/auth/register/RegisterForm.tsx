"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  ShoppingBag,
  Store,
  Upload,
} from "lucide-react";
import type { SocialProviderAvailability } from "@/lib/social-auth";
import { clearAuthToken } from "@/lib/api/client";
import { authClient } from "@/lib/auth-client";
import ImageUploadField from "@/components/dashboard/seller/image-upload-field";
import { updateMyProfile } from "@/lib/api/profile";
import {
  submitSellerApplication,
  type SellerApplicationPayload,
} from "@/lib/api/seller-application";
import {
  SELLER_DOCUMENT_TYPES as DOCUMENT_TYPES,
  isValidSellerDocument,
  readFileAsDataUrl,
} from "@/lib/seller-application-form";
import { cn } from "@/lib/utils";
import Field from "../Field";
import SocialButtons from "../SocialButtons";

const ROLES = [
  {
    value: "user",
    title: "Buyer",
    text: "Browse and buy right away.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    title: "Seller",
    text: "Needs admin verification.",
    icon: Store,
  },
] as const;

type RoleValue = "" | (typeof ROLES)[number]["value"];

type RegisterValues = {
  role: RoleValue;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  image: string[];
  businessName: string;
  businessDescription: string;
  businessAddress: string;
  nidNumber: string;
  document: string | null;
  documentName: string;
  termsAccepted: boolean;
};

type RegisterFieldName = keyof RegisterValues;
type RegisterErrors = Partial<Record<RegisterFieldName, string>>;

type StepId = "account" | "profile" | "business" | "verify";

const STEP_LABEL: Record<StepId, string> = {
  account: "Account",
  profile: "Profile",
  business: "Business",
  verify: "Verify",
};

const STEP_FIELDS: Record<StepId, RegisterFieldName[]> = {
  account: ["role", "name", "email", "password", "confirmPassword"],
  profile: ["phone", "image"],
  business: ["businessName", "businessAddress", "businessDescription"],
  verify: ["nidNumber", "document", "termsAccepted"],
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_VALUES: RegisterValues = {
  role: "",
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  phone: "",
  image: [],
  businessName: "",
  businessDescription: "",
  businessAddress: "",
  nidNumber: "",
  document: null,
  documentName: "",
  termsAccepted: false,
};

function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.name.trim()) errors.name = "Enter your full name.";
  else if (values.name.trim().length > 80) {
    errors.name = "Use 80 characters or fewer.";
  }

  const email = values.email.trim();
  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Create a password.";
  } else if (
    values.password.length < 6 ||
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password)
  ) {
    errors.password = "Min 6 chars, with upper & lower case.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!values.role) errors.role = "Choose how you want to use Bechedaw.";

  if (values.role === "seller") {
    if (!values.phone.trim()) errors.phone = "Enter your phone number.";

    if (!values.businessName.trim()) {
      errors.businessName = "Enter your business name.";
    }
    if (!values.businessDescription.trim()) {
      errors.businessDescription = "Describe your business.";
    }
    if (!values.businessAddress.trim()) {
      errors.businessAddress = "Enter your business address.";
    }
    if (!values.document) {
      errors.document = "Upload a NID or verification document.";
    }
    if (!values.termsAccepted) {
      errors.termsAccepted = "Accept the terms to continue.";
    }
  }

  return errors;
}

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1 text-xs font-medium leading-tight text-red-700"
    >
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export default function RegisterForm({
  providers,
}: {
  providers: SocialProviderAvailability;
}) {
  const [values, setValues] = useState<RegisterValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<RegisterFieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const router = useRouter();

  const isSeller = values.role === "seller";
  const steps: StepId[] = isSeller
    ? ["account", "profile", "business", "verify"]
    : ["account", "profile"];
  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const step = steps[safeIndex];
  const isLast = safeIndex === steps.length - 1;

  const errors = validateRegister(values);
  const hasValidPassword =
    values.password.length >= 6 &&
    /[A-Z]/.test(values.password) &&
    /[a-z]/.test(values.password);

  const setValue = (patch: Partial<RegisterValues>) => {
    setFormError(null);
    setValues((prev) => ({ ...prev, ...patch }));
  };

  const markTouched = (field: RegisterFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const visibleError = (field: RegisterFieldName) =>
    submitted || touched[field] ? errors[field] : undefined;

  const stepHasErrors = (id: StepId) =>
    STEP_FIELDS[id].some((field) => errors[field]);

  const touchStep = (id: StepId) => {
    setTouched((prev) => {
      const next = { ...prev };
      STEP_FIELDS[id].forEach((field) => {
        next[field] = true;
      });
      return next;
    });
  };

  const goNext = () => {
    if (stepHasErrors(step)) {
      touchStep(step);
      return;
    }
    setStepIndex(safeIndex + 1);
  };

  const goBack = () => setStepIndex(Math.max(0, safeIndex - 1));

  const handleDocument = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!isValidSellerDocument(file)) {
      setValue({ document: null, documentName: "" });
      toast.error("Use a PDF, PNG, JPEG or WEBP document of 5MB or less.");
      markTouched("document");
      return;
    }

    try {
      setValue({ document: await readFileAsDataUrl(file), documentName: file.name });
    } catch (error) {
      toast.error(errorMessage(error, "Could not read that document."));
    } finally {
      markTouched("document");
    }
  };

  const submitRegistration = async () => {
    setSubmitted(true);

    // If an earlier step has a problem, jump back to it.
    const firstBad = steps.findIndex((id) => stepHasErrors(id));
    if (firstBad !== -1) {
      setStepIndex(firstBad);
      return;
    }

    setFormError(null);
    setPending(true);

    try {
      if (!accountCreated) {
        const { error } = await authClient.signUp.email({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          role: values.role,
        });

        if (error) {
          const msg = error.message ?? "Could not create your account.";
          setFormError(msg);
          toast.error(msg);
          setStepIndex(0);
          return;
        }
        clearAuthToken();
        setAccountCreated(true);
      }

      const profilePatch: Record<string, string> = {};
      if (values.image[0]) profilePatch.image = values.image[0];
      if (values.phone.trim()) profilePatch.phone = values.phone.trim();

      if (Object.keys(profilePatch).length > 0) {
        try {
          await updateMyProfile(profilePatch);
        } catch {
          toast.error(
            "Account created, but your profile image or phone could not be saved. You can update it in profile settings.",
          );
        }
      }

      if (values.role === "seller") {
        const payload: SellerApplicationPayload = {
          phone: values.phone.trim(),
          businessName: values.businessName.trim(),
          businessDescription: values.businessDescription.trim(),
          businessAddress: values.businessAddress.trim(),
          nidNumber: values.nidNumber.trim() || null,
          document: values.document ?? "",
          documentName: values.documentName,
          termsAccepted: true,
        };
        await submitSellerApplication(payload);
        toast.success("Seller application submitted for review.");
        router.push("/dashboard/seller/application-status");
      } else {
        toast.success("Your buyer account is ready.");
        router.push("/dashboard/buyer");
      }

      router.refresh();
    } catch (error) {
      const msg = errorMessage(error, "Could not complete registration. Please try again.");
      setFormError(msg);
      toast.error(msg);
    } finally {
      setPending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLast) {
      goNext(); // Enter key on an earlier step = Next
      return;
    }
    void submitRegistration();
  };

  return (
    <>
      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        {/* Step indicator */}
        <div aria-label="Registration progress">
          <div className="flex items-center justify-between text-xs font-medium text-ink-500">
            <span>
              Step {safeIndex + 1} of {steps.length}
            </span>
            <span className="font-semibold text-primary-700">{STEP_LABEL[step]}</span>
          </div>
          <div className="mt-1.5 flex gap-1.5">
            {steps.map((id, i) => (
              <span
                key={id}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  i <= safeIndex ? "bg-primary-700" : "bg-ink-200",
                )}
              />
            ))}
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        {/* ---------------- Step 1: Account ---------------- */}
        {step === "account" && (
          <div className="space-y-3.5">
            <fieldset className="space-y-1.5">
              <legend className="text-[13px] font-semibold text-ink-800">
                How will you use Bechedaw?
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {ROLES.map(({ value, title, text, icon: Icon }) => {
                  const selected = values.role === value;

                  return (
                    <label
                      key={value}
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-xl border bg-white p-2.5 transition-all has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-700",
                        selected
                          ? "border-primary-700 bg-primary-50/70 ring-1 ring-primary-700"
                          : "border-ink-200 hover:border-ink-300",
                        accountCreated && "cursor-not-allowed opacity-60",
                      )}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={value}
                        checked={selected}
                        disabled={accountCreated}
                        onChange={() => setValue({ role: value })}
                        onBlur={() => markTouched("role")}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          selected
                            ? "bg-primary-700 text-white"
                            : "bg-ink-50 text-ink-600",
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-ink-900">
                          {title}
                        </span>
                        <span className="block text-[11px] leading-snug text-ink-500">
                          {text}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <FieldError id="role-error" message={visibleError("role")} />
            </fieldset>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field
                label="Full name"
                name="name"
                autoComplete="name"
                placeholder="Your full name"
                value={values.name}
                onChange={(e) => setValue({ name: e.target.value })}
                onBlur={() => markTouched("name")}
                error={visibleError("name")}
              />
              <Field
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) => setValue({ email: e.target.value })}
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
                onChange={(e) => setValue({ password: e.target.value })}
                onBlur={() => markTouched("password")}
                error={visibleError("password")}
              />
              <Field
                label="Confirm password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat password"
                value={values.confirmPassword}
                onChange={(e) => setValue({ confirmPassword: e.target.value })}
                onBlur={() => markTouched("confirmPassword")}
                error={visibleError("confirmPassword")}
              />
            </div>

            <p
              className={cn(
                "flex items-center gap-1.5 text-xs font-medium",
                hasValidPassword ? "text-primary-700" : "text-ink-500",
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>6+ characters with one uppercase and one lowercase letter.</span>
            </p>
          </div>
        )}

        {/* ---------------- Step 2: Profile ---------------- */}
        {step === "profile" && (
          <div className="space-y-3.5">
            <Field
              label="Phone number"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="e.g. +880 1XXX XXXXXX"
              required={isSeller}
              value={values.phone}
              onChange={(e) => setValue({ phone: e.target.value })}
              onBlur={() => markTouched("phone")}
              error={visibleError("phone")}
            />

            <ImageUploadField
              label="Profile image"
              value={values.image}
              onChange={(image) => setValue({ image })}
              max={1}
              multiple={false}
              hint="Optional. PNG, JPEG, WEBP or GIF."
              error={visibleError("image")}
            />
          </div>
        )}

        {/* ---------------- Step 3: Business (seller) ---------------- */}
        {step === "business" && (
          <div className="space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field
                label="Business name"
                name="businessName"
                autoComplete="organization"
                placeholder="Your shop or business"
                value={values.businessName}
                onChange={(e) => setValue({ businessName: e.target.value })}
                onBlur={() => markTouched("businessName")}
                error={visibleError("businessName")}
              />
              <Field
                label="Address / location"
                name="businessAddress"
                autoComplete="street-address"
                placeholder="City, area, street"
                value={values.businessAddress}
                onChange={(e) => setValue({ businessAddress: e.target.value })}
                onBlur={() => markTouched("businessAddress")}
                error={visibleError("businessAddress")}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="business-description"
                className="block text-[13px] font-semibold text-ink-800"
              >
                Business description
              </label>
              <textarea
                id="business-description"
                rows={4}
                value={values.businessDescription}
                onChange={(e) => setValue({ businessDescription: e.target.value })}
                onBlur={() => markTouched("businessDescription")}
                aria-invalid={Boolean(visibleError("businessDescription"))}
                placeholder="What do you sell and how long have you been trading?"
                className={cn(
                  "w-full resize-none rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-xs placeholder:text-ink-400 focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-700/15",
                  visibleError("businessDescription") && "border-red-500",
                )}
              />
              <FieldError message={visibleError("businessDescription")} />
            </div>

            <p className="rounded-xl bg-primary-50 px-3 py-2 text-xs leading-relaxed text-primary-800">
              An administrator reviews these details before you can list items.
            </p>
          </div>
        )}

        {/* ---------------- Step 4: Verify (seller) ---------------- */}
        {step === "verify" && (
          <div className="space-y-3.5">
            <Field
              label="NID / verification number"
              name="nidNumber"
              required={false}
              placeholder="Optional if you upload a document"
              value={values.nidNumber}
              onChange={(e) => setValue({ nidNumber: e.target.value })}
              onBlur={() => markTouched("nidNumber")}
              error={visibleError("nidNumber")}
            />

            <div className="space-y-1">
              <span className="block text-[13px] font-semibold text-ink-800">
                NID / verification document
              </span>
              <label
                htmlFor="verification-document"
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ink-300 bg-white px-3.5 py-3 transition-colors hover:border-primary-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-700",
                  visibleError("document") && "border-red-500 bg-red-50/50",
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                  {values.document ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink-900">
                    {values.documentName || "Choose a document"}
                  </span>
                  <span className="block text-xs text-ink-500">
                    PDF, PNG, JPEG or WEBP · up to 5MB
                  </span>
                </span>
                <input
                  id="verification-document"
                  type="file"
                  accept={DOCUMENT_TYPES.join(",")}
                  onChange={handleDocument}
                  onBlur={() => markTouched("document")}
                  className="sr-only"
                />
              </label>
              <FieldError message={visibleError("document")} />
              <p className="text-xs text-ink-500">
                Stored privately — visible to administrators only.
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-start gap-2.5 text-sm text-ink-700">
                <input
                  type="checkbox"
                  aria-labelledby="register-terms-label"
                  aria-invalid={Boolean(visibleError("termsAccepted"))}
                  checked={values.termsAccepted}
                  onChange={(e) => setValue({ termsAccepted: e.target.checked })}
                  onBlur={() => markTouched("termsAccepted")}
                  className="mt-0.5 h-4 w-4 rounded border-ink-300 accent-primary-700"
                />
                <p id="register-terms-label" className="leading-snug">
                  I accept the{' '}
                  <Link
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-primary-700 underline underline-offset-4"
                  >
                    Terms &amp; Conditions
                  </Link>{' '}
                  and confirm the information above is accurate.
                </p>
              </div>
              <FieldError message={visibleError("termsAccepted")} />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2.5">
          {safeIndex > 0 && (
            <button
              type="button"
              onClick={goBack}
              disabled={pending}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-700 transition-colors hover:border-ink-300 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
          )}

          {isLast ? (
            <button
              key="submit-registration"
              type="submit"
              disabled={pending}
              className="btn-primary h-10 flex-1 rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending
                ? "Submitting…"
                : isSeller
                  ? "Submit application"
                  : "Create buyer account"}
            </button>
          ) : (
            <button
              key="next-step"
              type="button"
              onClick={goNext}
              className="btn-primary inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold"
            >
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {step === "account" && <SocialButtons providers={providers} />}
    </>
  );
}