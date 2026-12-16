import RegisterForm from "@/components/auth/register/RegisterForm";
import type { Metadata } from "next";
import Link from "next/link";


export const metadata: Metadata = { title: "Create account | Bechedaw.com" };

export default function RegisterPage() {
  return (
    <div className="min-h-dvh bg-ink-50">
      <header className="flex items-center justify-between gap-4 px-6 py-5 sm:px-12">
        <AuthLogo />
        <p className="text-sm text-ink-600">
          <span className="hidden sm:inline">Have an account? </span>
          <Link href="/login" className="font-semibold text-primary-700 hover:underline">
            Sign in
          </Link>
        </p>
      </header>
      <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-6">
        <h1 className="text-center text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
          Create your account
        </h1>
        <p className="mt-3 text-center text-ink-600">Choose how you want to use Bechedaw.</p>
        <RegisterForm />
      </main>
    </div>
  );
}