import type { ReactNode } from "react";
import Link from "next/link";
import {
  Armchair,
  ArrowLeft,
  BadgeCheck,
  MapPin,
  ShieldCheck,
  Smartphone,
  Tag,
} from "lucide-react";
import AuthLogo from "./AuthLogo";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  asideTitle: string;
  asideDescription: string;
  maxWidthClass?: string;
  children: ReactNode;
};

const HIGHLIGHTS = [
  { icon: BadgeCheck, text: "Seller checks before listings go live" },
  { icon: Tag, text: "Clear pricing and item condition upfront" },
  { icon: ShieldCheck, text: "Track listings and orders from your account" },
] as const;

export default function AuthShell({
  mode,
  title,
  subtitle,
  asideTitle,
  asideDescription,
  maxWidthClass = "max-w-[440px]",
  children,
}: AuthShellProps) {
  const isLogin = mode === "login";

  return (
    <div className="grid h-dvh max-h-[100vh] overflow-y-auto bg-ink-50 lg:grid-cols-12">
      {/* Main form column */}
      <main className="flex flex-col bg-white px-5 py-6 sm:px-10 lg:col-span-7 lg:px-14 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <AuthLogo />
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </header>

        <div className={cn("mx-auto my-auto w-full py-8 sm:py-10", maxWidthClass)}>
          {/* Mode switcher */}
          <nav
            aria-label="Authentication mode"
            className="mb-7 grid grid-cols-2 rounded-xl border border-ink-200 bg-ink-50 p-1"
          >
            <Link
              href="/login"
              aria-current={isLogin ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center justify-center rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700",
                isLogin
                  ? "bg-white text-ink-900 shadow-xs"
                  : "text-ink-600 hover:text-ink-900",
              )}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              aria-current={!isLogin ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center justify-center rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700",
                !isLogin
                  ? "bg-white text-ink-900 shadow-xs"
                  : "text-ink-600 hover:text-ink-900",
              )}
            >
              Create account
            </Link>
          </nav>

          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
            {subtitle}
          </p>

          {children}

          <p className="mt-7 border-t border-ink-100 pt-5 text-center text-sm text-ink-600">
            {isLogin ? (
              <>
                New to Bechedaw?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </main>

      {/* Editorial marketplace panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary-900 p-12 text-white lg:col-span-5 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:22px_22px]"
        />

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-primary-100">
            Local marketplace
          </p>
          <h2 className="mt-6 max-w-md text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-4xl">
            {asideTitle}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-primary-100/90">
            {asideDescription}
          </p>
        </div>

        {/* Visual listing handover preview (decorative) */}
        <div aria-hidden="true" className="relative my-8 space-y-3">
          <div className="rounded-2xl border border-white/15 bg-white p-4 text-ink-900 shadow-xl shadow-black/20">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Smartphone className="h-7 w-7" strokeWidth={1.6} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-bold text-ink-900">
                    iPhone 13, 128 GB
                  </p>
                  <span className="shrink-0 rounded-lg bg-secondary-300 px-2.5 py-0.5 text-sm font-extrabold tabular-nums text-ink-900">
                    ৳58,000
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    Chattogram
                  </span>
                  <span className="rounded-full bg-ink-50 px-2 py-0.5 font-medium text-ink-700">
                    Like new
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="ml-6 rounded-2xl border border-white/10 bg-white/95 p-4 text-ink-900 shadow-lg shadow-black/15">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                <Armchair className="h-7 w-7" strokeWidth={1.6} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-bold text-ink-900">
                    Standing desk, oak
                  </p>
                  <span className="shrink-0 rounded-lg bg-secondary-300 px-2.5 py-0.5 text-sm font-extrabold tabular-nums text-ink-900">
                    ৳9,500
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    Dhaka
                  </span>
                  <span className="rounded-full bg-ink-50 px-2 py-0.5 font-medium text-ink-700">
                    Good condition
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ul className="relative space-y-3 border-t border-white/15 pt-6">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-2.5 text-sm text-primary-100"
            >
              <Icon className="h-4 w-4 shrink-0 text-secondary-300" aria-hidden="true" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
