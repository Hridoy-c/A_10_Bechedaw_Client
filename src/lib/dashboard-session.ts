import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import {
  toDashboardRole,
  type DashboardRole,
  type DashboardUser,
} from "@/lib/dashboard-role";

export type DashboardSession = {
  role: DashboardRole;
  user: DashboardUser;
};

/**
 * Server-only session read. The cookie is resolved before any dashboard UI is
 * rendered, so the first paint already has the verified user and role.
 */
export const getDashboardSession = cache(async (): Promise<DashboardSession> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const role = toDashboardRole((session.user as { role?: string }).role);
  if (!role) redirect("/login");

  const { name, email, image, sellerStatus, sellerSuspended, banned } = session.user as {
    name?: string;
    email?: string;
    image?: string | null;
    sellerStatus?: string | null;
    sellerSuspended?: boolean;
    banned?: boolean;
  };

  return {
    role,
    user: {
      name: name || "User",
      email: email || undefined,
      image: image ?? null,
      sellerStatus: sellerStatus ?? undefined,
      sellerSuspended: Boolean(sellerSuspended),
      banned: Boolean(banned),
    },
  };
});

export async function requireDashboardRole(role: DashboardRole) {
  const session = await getDashboardSession();
  if (session.role !== role) redirect(`/dashboard/${session.role}`);
  return session;
}

/** Seller dashboard pages require the same approved seller state enforced by the API. */
export async function requireApprovedSeller() {
  const session = await requireDashboardRole("seller");
  const { sellerStatus, sellerSuspended, banned } = session.user;

  if (sellerStatus !== "approved" || sellerSuspended || banned) {
    redirect("/dashboard/seller/application-status");
  }

  return session;
}

/**
 * The application-status page is also reachable by a rejected buyer whose role
 * was returned to `user`, and by suspended/banned sellers. It must not require
 * an approved seller role, but users with no application go to their dashboard.
 */
export async function requireSellerApplicationViewer() {
  const session = await getDashboardSession();
  const { sellerStatus, sellerSuspended, banned } = session.user;
  const hasApplication =
    (sellerStatus && sellerStatus !== "none") || sellerSuspended || banned;

  if (!hasApplication) redirect(`/dashboard/${session.role}`);
  return session;
}
