"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCw } from "lucide-react";

export default function CategoriesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Categories page failed:", error);
  }, [error]);

  return (
    <main className="container-x flex min-h-[50vh] flex-col items-center justify-center py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-heading text-xl font-semibold text-ink-900">
        We couldn’t load this page
      </h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">
        Check your connection and try again. If the problem continues, please contact support.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => reset()} className="btn-primary">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
        <Link href="/contact" className="btn-outline">
          Contact support
        </Link>
      </div>
    </main>
  );
}