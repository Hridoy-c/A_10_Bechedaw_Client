import Link from "next/link";
import { Tag } from "lucide-react";

type AuthLogoProps = {
  tone?: "dark" | "light";
};

export default function AuthLogo({ tone = "dark" }: AuthLogoProps) {
  const isLight = tone === "light";

  return (
    <Link
      href="/"
      className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-600"
      aria-label="Bechedaw.com home"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-white shadow-xs">
        <Tag className="h-5 w-5" aria-hidden="true" />
      </span>
      <span
        className={`text-xl font-extrabold tracking-tight ${
          isLight ? "text-white" : "text-ink-900"
        }`}
      >
        Bechedaw
        <span className={isLight ? "text-secondary-300" : "text-secondary-500"}>
          .com
        </span>
      </span>
    </Link>
  );
}
