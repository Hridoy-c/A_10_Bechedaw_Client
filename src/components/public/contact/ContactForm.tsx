"use client";

import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import Field from "@/components/auth/Field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/lib/actions/contact";
import { cn } from "@/lib/utils";

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "seller", label: "Seller verification" },
  { value: "listing", label: "Listing report or issue" },
  { value: "order", label: "Order or account help" },
] as const;

type TopicValue = (typeof TOPICS)[number]["value"];

type ContactValues = {
  name: string;
  email: string;
  topic: TopicValue;
  subject: string;
  message: string;
  website: string; // honeypot
};

type ContactFieldName = "name" | "email" | "subject" | "message";
type ContactErrors = Partial<Record<ContactFieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 2000;

const INITIAL_VALUES: ContactValues = {
  name: "",
  email: "",
  topic: "general",
  subject: "",
  message: "",
  website: "",
};

function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  const name = values.name.trim();
  if (!name) errors.name = "Enter your full name.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";

  const email = values.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as you@example.com.";
  }

  const subject = values.subject.trim();
  if (!subject) errors.subject = "Enter a short subject for your message.";
  else if (subject.length < 3) errors.subject = "Subject must be at least 3 characters.";

  const message = values.message.trim();
  if (!message) {
    errors.message = "Enter your message.";
  } else if (message.length < MIN_MESSAGE_LENGTH) {
    errors.message = `Add a bit more detail (at least ${MIN_MESSAGE_LENGTH} characters).`;
  }

  return errors;
}

export default function ContactForm() {
  const topicId = useId();
  const messageId = useId();

  const [values, setValues] = useState<ContactValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<ContactFieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  const errors = validateContact(values);
  const messageLength = values.message.trim().length;

  const updateField = (field: keyof ContactValues, value: string) => {
    setServerError(null);
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const markTouched = (field: ContactFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const visibleError = (field: ContactFieldName) =>
    submitted || touched[field] ? errors[field] : undefined;

  const messageError = visibleError("message");

  const reset = () => {
    setValues(INITIAL_VALUES);
    setTouched({});
    setSubmitted(false);
    setServerError(null);
    setReference(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;

    setSubmitted(true);
    setServerError(null);

    if (Object.keys(errors).length > 0) return;

    setSending(true);
    try {
      const result = await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        topic: values.topic,
        subject: values.subject.trim(),
        message: values.message.trim(),
        website: values.website,
      });

      setReference(result.reference || "received");
      toast.success("Message sent", {
        description: "Thanks for reaching out. We will get back to you by email.",
      });
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not send your message.";
      setServerError(text);
      toast.error("Message not sent", { description: text });
    } finally {
      setSending(false);
    }
  };

  /* ---------------------------- success state ---------------------------- */
  if (reference) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-ink-200 bg-white p-8 text-center shadow-sm sm:p-12"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-bold tracking-tight text-ink-900">
          Thanks, your message is on its way
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-600">
          We received your message and will reply to{" "}
          <span className="font-semibold text-ink-800">{values.email.trim()}</span>.
        </p>

        {reference !== "received" && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-ink-50 px-3 py-1.5 text-xs text-ink-600">
            Reference
            <span className="font-mono font-semibold tracking-wide text-ink-900">{reference}</span>
          </p>
        )}

        <div className="mt-6">
          <button type="button" onClick={reset} className="btn-outline">
            Send another message
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------- the form ------------------------------ */
  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={sending}
      className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-ink-900">Send a message</h2>
        <p className="mt-1 text-sm text-ink-600">
          Fill in the details below and pick the topic that best matches your inquiry.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      )}

      <div className="space-y-5">
        {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={(e) => updateField("website", e.target.value)}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Full name"
            name="name"
            autoComplete="name"
            maxLength={80}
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
            maxLength={120}
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            onBlur={() => markTouched("email")}
            error={visibleError("email")}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={topicId} className="block text-[13px] font-semibold text-ink-800">
              Topic
            </label>
            <NativeSelect
              id={topicId}
              name="topic"
              value={values.topic}
              onChange={(e) => updateField("topic", e.target.value as TopicValue)}
              className="w-full [&>select]:h-10 [&>select]:rounded-xl [&>select]:border-ink-200 [&>select]:bg-white [&>select]:px-3.5 [&>select]:text-sm [&>select]:text-ink-900 [&>select]:focus-visible:border-primary-700 [&>select]:focus-visible:ring-3 [&>select]:focus-visible:ring-primary-700/15"
            >
              {TOPICS.map((topic) => (
                <NativeSelectOption key={topic.value} value={topic.value}>
                  {topic.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <Field
            label="Subject"
            name="subject"
            maxLength={120}
            placeholder="Brief summary of your inquiry"
            value={values.subject}
            onChange={(e) => updateField("subject", e.target.value)}
            onBlur={() => markTouched("subject")}
            error={visibleError("subject")}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={messageId} className="block text-[13px] font-semibold text-ink-800">
              Message
            </label>
            <span
              className={cn(
                "text-xs tabular-nums",
                messageLength >= MIN_MESSAGE_LENGTH ? "text-primary-700" : "text-ink-500",
              )}
            >
              {messageLength} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>

          <Textarea
            id={messageId}
            name="message"
            rows={6}
            required
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Share relevant details such as a listing title, category, or order reference."
            value={values.message}
            onChange={(e) => updateField("message", e.target.value)}
            onBlur={() => markTouched("message")}
            aria-invalid={Boolean(messageError)}
            aria-describedby={messageError ? `${messageId}-error` : `${messageId}-hint`}
            className={cn(
              "min-h-36 rounded-xl border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-700/15",
              messageError &&
                "border-red-500 focus-visible:border-red-600 focus-visible:ring-red-600/15",
            )}
          />

          {messageError ? (
            <p
              id={`${messageId}-error`}
              role="alert"
              className="flex items-start gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{messageError}</span>
            </p>
          ) : (
            <p id={`${messageId}-hint`} className="text-xs text-ink-500">
              Minimum {MIN_MESSAGE_LENGTH} characters. Avoid sharing passwords, card numbers, or
              private payment tokens.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-500">We reply to the email address you provide.</p>
          <button
            type="submit"
            disabled={sending}
            className="btn-primary h-11 w-full rounded-xl px-6 text-sm disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{sending ? "Sending..." : "Send message"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}