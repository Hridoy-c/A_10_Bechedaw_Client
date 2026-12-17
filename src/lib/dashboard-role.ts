export type DashboardRole = "buyer" | "seller" | "admin";

const DASHBOARD_ROLES: readonly DashboardRole[] = ["buyer", "seller", "admin"];

/**
 * Normalizes session/account roles to the dashboard route slugs used by the UI.
 * Account role "user" is the buyer dashboard.
 */
export function toDashboardRole(role: unknown): DashboardRole {
  return DASHBOARD_ROLES.includes(role as DashboardRole)
    ? (role as DashboardRole)
    : "buyer";
}
