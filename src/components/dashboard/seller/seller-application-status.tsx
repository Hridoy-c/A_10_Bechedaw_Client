"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock3,
  LogOut,
  PauseCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/api/client";
import {
  getMySellerApplication,
  type SellerApplicationState,
  type SellerApplicationStatus,
} from "@/lib/api/seller-application";
import { cn } from "@/lib/utils";

const STATUS: Record<
  SellerApplicationStatus,
  { label: string; description: string; icon: typeof Clock3; className: string }
> = {
  none: {
    label: "Not submitted",
    description: "Submit a seller application to start verification.",
    icon: AlertCircle,
    className: "bg-ink-100 text-ink-700",
  },
  pending: {
    label: "Pending",
    description:
      "Your seller application is under review. You will be able to access seller features once an administrator approves your application.",
    icon: Clock3,
    className: "bg-amber-100 text-amber-800",
  },
  approved: {
    label: "Approved",
    description: "Your application was approved. Seller tools are now available.",
    icon: CheckCircle2,
    className: "bg-emerald-100 text-emerald-800",
  },
  rejected: {
    label: "Rejected",
    description:
      "Your application was not approved. Review the reason below or contact support.",
    icon: XCircle,
    className: "bg-red-100 text-red-800",
  },
  suspended: {
    label: "Suspended",
    description:
      "Seller operations are temporarily unavailable for this account.",
    icon: PauseCircle,
    className: "bg-orange-100 text-orange-800",
  },
  banned: {
    label: "Banned",
    description: "This account cannot access seller features.",
    icon: Ban,
    className: "bg-slate-800 text-white",
  },
};

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function SellerApplicationStatusView() {
  const router = useRouter();
  const [state, setState] = useState<SellerApplicationState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const load = async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      setState(await getMySellerApplication());
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load your application status.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void load();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    const { error: signOutError } = await authClient.signOut();
    setLoggingOut(false);

    if (signOutError) {
      toast.error(signOutError.message ?? "Could not log out. Please try again.");
      return;
    }

    clearAuthToken();
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  const status = state?.status ?? "none";
  const copy = STATUS[status];
  const StatusIcon = copy.icon;
  const application = state?.application;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight text-ink-900">
          Seller application status
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Track the admin review of your seller application.
        </p>
      </header>

      {loading ? (
        <div className="rounded-2xl border border-ink-100 bg-white p-8 text-center text-sm text-ink-500 shadow-sm">
          Loading application status…
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center shadow-sm">
          <p className="text-sm font-medium text-red-800">{error}</p>
          <Button type="button" onClick={() => void load()} className="mt-4">
            Try again
          </Button>
        </div>
      ) : (
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-2xl",
                copy.className,
              )}
            >
              <StatusIcon className="h-8 w-8" aria-hidden />
            </span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-ink-500">
              Current status: {copy.label}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-ink-900">
              {application ? "Application Submitted" : "No application submitted"}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-600">
              {copy.description}
            </p>
          </div>

          {application && (
            <dl className="mt-8 grid gap-4 rounded-xl border border-ink-100 bg-ink-50/70 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-ink-500">Business name</dt>
                <dd className="mt-1 text-sm font-semibold text-ink-900">
                  {application.businessName ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-500">
                  Application submission date
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink-900">
                  {formatDate(application.appliedAt ?? application.createdAt)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-ink-500">Current status</dt>
                <dd className="mt-1 text-sm font-semibold text-ink-900">
                  {copy.label}
                </dd>
              </div>
              {application.rejectionReason && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-ink-500">
                    Rejection reason
                  </dt>
                  <dd className="mt-1 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                    {application.rejectionReason}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => void load(true)}
              disabled={refreshing}
            >
              <RefreshCw
                className={cn("mr-2 h-4 w-4", refreshing && "animate-spin")}
                aria-hidden
              />
              {refreshing ? "Checking…" : "View latest status"}
            </Button>
            <Button type="button" variant="outline" onClick={handleLogout} disabled={loggingOut}>
              <LogOut className="mr-2 h-4 w-4" aria-hidden />
              {loggingOut ? "Logging out…" : "Logout"}
            </Button>
            {!application && (
              <Button render={<Link href="/become-seller" />}>
                Start seller application
              </Button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
