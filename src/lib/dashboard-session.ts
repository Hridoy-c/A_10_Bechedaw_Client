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

  const { name, email, image } = session.user as {
    name?: string;
    email?: string;
    image?: string | null;
  };

  return {
    role,
    user: {
      name: name || "User",
      email: email || undefined,
      image: image ?? null,
    },
  };
});

export async function requireDashboardRole(role: DashboardRole) {
  const session = await getDashboardSession();
  if (session.role !== role) redirect(`/dashboard/${session.role}`);
  return session;
}
