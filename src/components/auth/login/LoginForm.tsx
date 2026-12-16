"use client";

import Link from "next/link";
import Field from "../Field";

export default function LoginForm() {
  return (
    <form method="post" onSubmit={(e) => e.preventDefault()} className="mt-8 space-y-5">
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-ink-700">
          <input type="checkbox" name="remember" className="h-4 w-4 accent-primary-700" />
          Keep me signed in
        </label>
        <Link href="/forgot-password" className="font-semibold text-primary-700 hover:underline">
          Forgot password?
        </Link>
      </div>
      <button type="submit" className="btn-primary h-12 w-full rounded-xl text-base">
        Sign in
      </button>
    </form>
  );
}