"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { LucideIcon } from "lucide-react";
import { clearAuthToken } from "@/lib/api/client";
import {
  ArrowLeftRightIcon,
  BadgeCheckIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  HeartIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  LogOutIcon,
  PackageIcon,
  PlusCircleIcon,
  ReceiptIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  StarIcon,
  StoreIcon,
  TagIcon,
  TagsIcon,
  TruckIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { type DashboardRole, type DashboardUser } from "@/lib/dashboard-role";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

export type Role = "buyer" | "seller" | "admin";

export type MenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
};

export const menuItemsByRole: Record<Role, MenuItem[]> = {
  buyer: [
    {
      label: "Overview",
      href: "/dashboard/buyer",
      icon: LayoutDashboardIcon,
      exact: true,
    },
    {
      label: "My Orders",
      href: "/dashboard/buyer/orders",
      icon: ShoppingBagIcon,
    },
    {
      label: "Payment History",
      href: "/dashboard/buyer/payments",
      icon: ReceiptIcon,
    },
    {
      label: "My Wishlist",
      href: "/dashboard/buyer/wishlist",
      icon: HeartIcon,
    },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: StarIcon },
    {
      label: "Become a Seller",
      href: "/become-seller",
      icon: StoreIcon,
    },
    {
      label: "Profile Settings",
      href: "/dashboard/buyer/settings",
      icon: UserCogIcon,
    },
  ],
  seller: [
    {
      label: "Overview",
      href: "/dashboard/seller",
      icon: LayoutDashboardIcon,
      exact: true,
    },
    {
      label: "My Listings",
      href: "/dashboard/seller/listings",
      icon: PackageIcon,
      exact: true,
    },
    {
      label: "Create Listing",
      href: "/dashboard/seller/listings/create",
      icon: PlusCircleIcon,
    },
    { label: "My Sales", href: "/dashboard/seller/sales", icon: ReceiptIcon },
    {
      label: "Pending Shipments",
      href: "/dashboard/seller/pending-shipments",
      icon: TruckIcon,
    },
    {
      label: "Customer Reviews",
      href: "/dashboard/seller/reviews",
      icon: StarIcon,
    },
    {
      label: "My Purchases",
      href: "/dashboard/seller/purchases",
      icon: ShoppingCartIcon,
    },
    { label: "My Wishlist", href: "/dashboard/seller/wishlist", icon: HeartIcon },
    {
      label: "Profile Settings",
      href: "/dashboard/seller/profile",
      icon: UserCogIcon,
    },
  ],
  admin: [
    {
      label: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboardIcon,
      exact: true,
    },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: UsersIcon },
    {
      label: "Manage Sellers",
      href: "/dashboard/admin/sellers",
      icon: BadgeCheckIcon,
    },
    {
      label: "Manage Listings",
      href: "/dashboard/admin/listings",
      icon: ListChecksIcon,
    },
    {
      label: "Manage Categories",
      href: "/dashboard/admin/categories",
      icon: TagsIcon,
    },
    {
      label: "Manage Orders",
      href: "/dashboard/admin/orders",
      icon: ClipboardListIcon,
    },
    {
      label: "Manage Transactions",
      href: "/dashboard/admin/transactions",
      icon: ArrowLeftRightIcon,
    },
    {
      label: "Manage Reviews",
      href: "/dashboard/admin/reviews",
      icon: StarIcon,
    },
    {
      label: "Profile Settings",
      href: "/dashboard/admin/profile",
      icon: UserCogIcon,
    },
  ],
};

const roleLabel: Record<Role, string> = {
  buyer: "Buyer workspace",
  seller: "Seller workspace",
  admin: "Admin workspace",
};

const itemClass =
  "relative h-10 rounded-xl px-3 text-sm font-medium text-ink-600 transition-colors hover:bg-primary-50 hover:text-primary-800";

const activeItemClass =
  "bg-primary-700 text-white shadow-sm hover:bg-primary-700 hover:text-white after:absolute after:right-2.5 after:top-1/2 after:h-1.5 after:w-1.5 after:-translate-y-1/2 after:rounded-full after:bg-secondary-400 group-data-[collapsible=icon]:after:hidden";

const DashboardSidebar = ({
  role,
  user,
}: {
  role: DashboardRole;
  user: DashboardUser;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const initial = user.name.trim().charAt(0).toUpperCase() || "?";
  const approvedSeller =
    user.sellerStatus === "approved" && !user.sellerSuspended && !user.banned;
  const items =
    role === "seller" && !approvedSeller
      ? [
          {
            label: "Application Status",
            href: "/dashboard/seller/application-status",
            icon: ClipboardCheckIcon,
            exact: true,
          },
        ]
      : menuItemsByRole[role];

  const isActive = (item: MenuItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError(null);
    const { error } = await authClient.signOut();
    setLoggingOut(false);

    if (error) {
      const msg = error.message ?? "Logout failed. Please try again.";
      setLogoutError(msg);
      toast.error(msg);
      return;
    }

    clearAuthToken();
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  return (
    <Sidebar collapsible="icon" className="border-ink-100 bg-white">
      <div className="flex h-full min-h-0 w-full flex-col bg-white">
        {/* Brand */}
        <SidebarHeader className="gap-0 px-3 pb-3 pt-5">
          <Link
            href="/"
            aria-label="Bechedaw.com home"
            className="flex items-center gap-2.5 group-data-[collapsible=icon]:hidden"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-white shadow-sm">
              <TagIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate text-lg font-extrabold tracking-tight text-ink-900">
                Bechedaw<span className="text-secondary-500">.com</span>
              </span>
              <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
                Dashboard
              </span>
            </span>
          </Link>

          <Link
            href="/"
            aria-label="Bechedaw.com home"
            className="mx-auto hidden h-10 w-10 items-center justify-center rounded-xl bg-primary-700 text-white shadow-sm group-data-[collapsible=icon]:flex"
          >
            <TagIcon className="h-5 w-5" aria-hidden="true" />
          </Link>

          <div
            className="mt-4 h-px bg-ink-100 group-data-[collapsible=icon]:hidden"
            aria-hidden
          />
        </SidebarHeader>

        {/* Navigation */}
        <SidebarContent className="px-2 pt-2 group-data-[collapsible=icon]:px-0">
          <SidebarGroup className="py-0">
            <SidebarGroupLabel className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400 group-data-[collapsible=icon]:hidden">
              {roleLabel[role]}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {items.map((item) => {
                  const active = isActive(item);

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={
                          <Link
                            href={item.href}
                            onClick={() => setOpenMobile(false)}
                            aria-current={active ? "page" : undefined}
                          />
                        }
                        tooltip={item.label}
                        className={cn(itemClass, active && activeItemClass)}
                      >
                        <item.icon />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Account */}
        <SidebarFooter className="gap-2 border-t border-ink-100 p-2 group-data-[collapsible=icon]:p-1.5">
          <div className="flex items-center gap-2.5 overflow-hidden rounded-xl border border-ink-100 bg-ink-50 p-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-800 ring-2 ring-white group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8">
              {initial}
            </span>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold text-ink-900">
                {user.name}
              </p>
              <span className="mt-1 inline-flex rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-800">
                {role}
              </span>
            </div>
          </div>

          {logoutError && (
            <p role="alert" className="px-2 text-xs font-medium text-red-600">
              {logoutError}
            </p>
          )}

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleLogout}
                disabled={loggingOut}
                tooltip="Logout"
                className="h-10 rounded-xl px-3 text-sm font-medium text-ink-500 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <LogOutIcon />
                <span className="group-data-[collapsible=icon]:hidden">
                  {loggingOut ? "Logging out..." : "Logout"}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </div>

      <SidebarRail />
    </Sidebar>
  );
};

export default DashboardSidebar;
