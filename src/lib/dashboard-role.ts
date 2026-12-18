export type DashboardRole = "buyer" | "seller" | "admin";

export type DashboardUser = {
  name: string;
  email?: string;
  image?: string | null;
  sellerStatus?: string | null;
  sellerSuspended?: boolean;
  banned?: boolean;
};

const DASHBOARD_ROLES: readonly DashboardRole[] = ["buyer", "seller", "admin"];

/**
 * Converts an account role to a dashboard route role.
 * Returns null when the role is missing or unknown so callers never silently
 * treat an unresolved user as a buyer.
 */
export function toDashboardRole(role: unknown): DashboardRole | null {
  if (role === "user" || role === "buyer") return "buyer";
  if (role === "seller" || role === "admin") return role;
  return null;
}

export function isDashboardRole(value: unknown): value is DashboardRole {
  return DASHBOARD_ROLES.includes(value as DashboardRole);
}
