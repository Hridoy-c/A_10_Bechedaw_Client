import AuthLogo from "@/components/auth/AuthLogo";
import LoginForm from "@/components/auth/login/LoginForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sign in | Bechedaw.com" };

const CHAT = [
  { mine: true, text: "Is the oak desk still available?" },
  { mine: false, text: "Yes. You can see it in Dhanmondi this evening." },
  { mine: true, text: "Great, I’ll come at 6." },
];

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex flex-col px-6 py-8 sm:px-12">
        <AuthLogo />
        <div className="m-auto w-full max-w-sm py-12">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Welcome back</h1>
          <p className="mt-2 text-ink-600">Sign in to manage your listings and messages.</p>
          <LoginForm />
          <p className="mt-6 text-center text-sm text-ink-600">
            New to Bechedaw?{" "}
            <Link href="/register" className="font-semibold text-primary-700 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </section>

      <aside className="hidden flex-col justify-center bg-primary-900 px-16 lg:flex">
        <h2 className="max-w-md text-4xl font-extrabold leading-tight text-white">
          Your buyers are a message away.
        </h2>
        <ul aria-hidden="true" className="mt-10 flex max-w-md flex-col gap-3">
          {CHAT.map((m) => (
            <li
              key={m.text}
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm font-medium ${
                m.mine
                  ? "self-end rounded-br-sm bg-secondary-300 text-ink-900"
                  : "self-start rounded-bl-sm bg-white text-ink-800"
              }`}
            >
              {m.text}
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}