"use client";

import { useState } from "react";
import { ShoppingBag, Store } from "lucide-react";
import Field from "../Field";


const ROLES = [
  { value: "user", title: "I want to buy", text: "Browse listings and chat with sellers.", icon: ShoppingBag },
  { value: "seller", title: "I want to sell", text: "Post listings. We check sellers first.", icon: Store },
] as const;

export default function RegisterForm() {
  const [role, setRole] = useState<(typeof ROLES)[number]["value"]>("user");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm !== "" && password !== confirm;

  return (
    <form method="post" onSubmit={(e) => e.preventDefault()} className="mt-8">
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Account type</legend>
        {ROLES.map(({ value, title, text, icon: Icon }) => (
          <label
            key={value}
            className="flex cursor-pointer gap-3 rounded-2xl border-2 border-ink-200 bg-white p-4 transition-colors has-checked:border-primary-700 has-checked:bg-primary-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-600"
          >
            <input
              type="radio"
              name="role"
              value={value}
              checked={role === value}
              onChange={() => setRole(value)}
              className="sr-only"
            />
            <Icon className="h-6 w-6 shrink-0 text-primary-700" />
            <span>
              <span className="block font-bold text-ink-900">{title}</span>
              <span className="mt-0.5 block text-sm text-ink-600">{text}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="mt-5 grid gap-5 rounded-3xl border border-ink-100 bg-white p-6 sm:grid-cols-2 sm:p-8">
        <Field label="Full name" name="name" autoComplete="name" />
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" />
        <div className="sm:col-span-2">
          <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </div>
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          hint="At least 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Field
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          aria-invalid={mismatch}
          hint={mismatch ? "Passwords do not match." : "Type it again."}
        />
        <button
          type="submit"
          disabled={mismatch}
          className="btn-primary h-12 rounded-xl text-base disabled:opacity-50 sm:col-span-2"
        >
          {role === "seller" ? "Create seller account" : "Create account"}
        </button>
      </div>
    </form>
  );
}