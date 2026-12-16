"use client";

import { useId, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import Field from "@/components/auth/Field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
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
};

type ContactFieldName = "name" | "email" | "subject" | "message";
type ContactErrors = Partial<Record<ContactFieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE_LENGTH = 20;

function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your full name.";
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as you@example.com.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Enter a short subject for your message.";
  }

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
  const [values, setValues] = useState<ContactValues>({
    name: "",
    email: "",
    topic: "general",
    subject: "",
    message: "",
  });
  const [touched, setTouched] = useState<Partial<Record<ContactFieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [previewDone, setPreviewDone] = useState(false);

  const errors = validateContact(values);
  const messageLength = values.message.trim().length;

  const updateField = (field: ContactFieldName, value: string) => {
    setPreviewDone(false);
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const markTouched = (field: ContactFieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const visibleError = (field: ContactFieldName) =>
    submitted || touched[field] ? errors[field] : undefined;

  const messageError = visibleError("message");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({
      name: true,
      email: true,
      subject: true,
      message: true,
    });

    if (Object.keys(errors).length > 0) {
      setPreviewDone(false);
      return;
    }

    setPreviewDone(true);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-2xl border border-ink-200 bg-white p-6 sm:p-8"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-ink-900">
          Send a message
        </h2>
        <p className="mt-1 text-sm text-ink-600">
          Fill in the details below and pick the topic that best matches your
          inquiry.
        </p>
      </div>

      {previewDone && (
        <div
          role="status"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-3 text-sm text-primary-900"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-primary-700"
            aria-hidden="true"
          />
          <p>
            Message details validated for{" "}
            <span className="font-semibold">{values.email.trim()}</span>. UI
            preview only — contact backend is not connected yet.
          </p>
        </div>
      )}

      <div className="space-y-5">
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
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor={topicId}
              className="block text-sm font-semibold text-ink-800"
            >
              Topic
            </label>
            <NativeSelect
              id={topicId}
              name="topic"
              value={values.topic}
              onChange={(e) => {
                setPreviewDone(false);
                setValues((prev) => ({
                  ...prev,
                  topic: e.target.value as TopicValue,
                }));
              }}
              className="w-full [&>select]:h-11 [&>select]:rounded-xl [&>select]:border-ink-200 [&>select]:bg-white [&>select]:px-3.5 [&>select]:text-base [&>select]:text-ink-900 [&>select]:focus-visible:border-primary-700 [&>select]:focus-visible:ring-3 [&>select]:focus-visible:ring-primary-700/15 sm:[&>select]:text-sm"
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
            placeholder="Brief summary of your inquiry"
            value={values.subject}
            onChange={(e) => updateField("subject", e.target.value)}
            onBlur={() => markTouched("subject")}
            error={visibleError("subject")}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={messageId}
              className="block text-sm font-semibold text-ink-800"
            >
              Message
            </label>
            <span className="text-xs tabular-nums text-ink-500">
              {messageLength} / {MIN_MESSAGE_LENGTH}+ chars
            </span>
          </div>

          <Textarea
            id={messageId}
            name="message"
            rows={5}
            required
            placeholder="Share relevant details such as a listing title, category, or order reference."
            value={values.message}
            onChange={(e) => updateField("message", e.target.value)}
            onBlur={() => markTouched("message")}
            aria-invalid={Boolean(messageError)}
            aria-describedby={
              messageError ? `${messageId}-error` : `${messageId}-hint`
            }
            className={cn(
              "min-h-32 rounded-xl border-ink-200 bg-white px-3.5 py-2.5 text-base text-ink-900 placeholder:text-ink-400 focus-visible:border-primary-700 focus-visible:ring-3 focus-visible:ring-primary-700/15 sm:text-sm",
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
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{messageError}</span>
            </p>
          ) : (
            <p id={`${messageId}-hint`} className="text-xs text-ink-500">
              Avoid sharing passwords, card numbers, or private payment tokens.
            </p>
          )}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            className="btn-primary h-11 w-full rounded-xl px-6 text-sm sm:w-auto"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send message</span>
          </button>
        </div>
      </div>
    </form>
  );
}
