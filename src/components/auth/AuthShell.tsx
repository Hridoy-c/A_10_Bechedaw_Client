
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
  mode: "login" | "register" | "forgot" | "reset";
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

const tabClass =
  "flex h-9 items-center justify-center rounded-lg text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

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
  const showTabs = mode === "login" || mode === "register";

  return (
    <div className="grid h-dvh grid-cols-1 overflow-hidden bg-white lg:grid-cols-12">
      <main className="relative flex min-h-0 flex-col px-5 py-4 sm:px-10 lg:col-span-7 lg:px-14 lg:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-100/60 blur-3xl"
        />

        <header className="relative flex items-center justify-between gap-4">
          <AuthLogo />

          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
        </header>

        <div className="relative flex min-h-0 flex-1 items-center justify-center">
          <div
            className={cn(
              "-mx-1 max-h-full w-full overflow-y-auto px-1 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              maxWidthClass,
            )}
          >
            {showTabs && (
              <nav
                aria-label="Authentication mode"
                className="mb-5 grid grid-cols-2 rounded-xl border border-ink-200 bg-ink-50 p-1"
              >
                <Link
                  href="/login"
                  aria-current={isLogin ? "page" : undefined}
                  className={cn(
                    tabClass,
                    isLogin
                      ? "bg-white text-ink-900 shadow-sm"
                      : "text-ink-500 hover:text-ink-900",
                  )}
                >
                  Sign in
                </Link>

                <Link
                  href="/register"
                  aria-current={!isLogin ? "page" : undefined}
                  className={cn(
                    tabClass,
                    !isLogin
                      ? "bg-white text-ink-900 shadow-sm"
                      : "text-ink-500 hover:text-ink-900",
                  )}
                >
                  Create account
                </Link>
              </nav>
            )}

            <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">
              {title}
            </h1>

            <p className="mt-1 text-sm leading-relaxed text-ink-600">
              {subtitle}
            </p>

            {children}
          </div>
        </div>
      </main>

      <aside className="relative hidden min-h-0 flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-800 via-primary-900 to-ink-900 p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.15] [background-image:radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary-400/25 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-primary-400/25 blur-3xl"
        />

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-primary-100 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary-300" />
            Local marketplace
          </p>

          <h2 className="mt-5 max-w-md text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            {asideTitle}
          </h2>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-primary-100/90 xl:text-base">
            {asideDescription}
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative my-4 space-y-3 [@media(max-height:720px)]:hidden"
        >
          <div className="rounded-2xl border border-white/20 bg-white/95 p-3.5 text-ink-900 shadow-xl shadow-black/20 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Smartphone className="h-6 w-6" strokeWidth={1.6} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold">
                    iPhone 13, 128 GB
                  </p>
                  <span className="shrink-0 rounded-lg bg-secondary-300 px-2 py-0.5 text-xs font-extrabold tabular-nums">
                    ৳58,000
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Chattogram
                  </span>
                  <span className="rounded-full bg-ink-50 px-2 py-0.5 font-medium text-ink-700">
                    Like new
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="ml-8 rounded-2xl border border-white/15 bg-white/90 p-3.5 text-ink-900 shadow-lg shadow-black/15 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                <Armchair className="h-6 w-6" strokeWidth={1.6} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold">
                    Standing desk, oak
                  </p>
                  <span className="shrink-0 rounded-lg bg-secondary-300 px-2 py-0.5 text-xs font-extrabold tabular-nums">
                    ৳9,500
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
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

        <ul className="relative space-y-2.5 border-t border-white/15 pt-5">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-center gap-2.5 text-sm text-primary-100"
            >
              <Icon
                className="h-4 w-4 shrink-0 text-secondary-300"
                aria-hidden="true"
              />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
