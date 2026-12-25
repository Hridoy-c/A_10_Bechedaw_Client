"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ChevronDown,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { toDashboardRole, type DashboardRole } from "@/lib/dashboard-role";
import { cn } from "@/lib/utils";
import { clearAuthToken } from "@/lib/api/client";

export type NavUser = {
  name: string;
  role: "admin" | "user" | "seller";
  email?: string;
  image?: string;
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse-listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

type UserLink = { href: string; label: string; icon: LucideIcon };

// প্রতিটি রোলের Profile Settings পেজ আলাদা রুটে আছে
const PROFILE_HREF: Record<DashboardRole, string> = {
  admin: "/dashboard/admin/profile",
  seller: "/dashboard/seller/profile",
  buyer: "/dashboard/buyer/settings",
};

function getUserLinks(user: NavUser): UserLink[] {
  const dashboardRole = toDashboardRole(user.role);
  if (!dashboardRole) return [];

  const base = `/dashboard/${dashboardRole}`;

  return [
    { href: base, label: "Dashboard", icon: LayoutDashboard },
    ...(dashboardRole === "seller"
      ? [
          {
            href: "/dashboard/seller/listings",
            label: "My Listings",
            icon: ListChecks,
          },
        ]
      : []),
    // অ্যাডমিনের কোনো অর্ডার নেই, তাই তার মেনুতে দেখানো হয় না
    ...(dashboardRole === "admin"
      ? []
      : [
          {
            href:
              dashboardRole === "seller"
                ? "/dashboard/seller/purchases"
                : "/dashboard/buyer/orders",
            label: "My Orders",
            icon: ShoppingBag,
          },
        ]),
    {
      href: PROFILE_HREF[dashboardRole],
      label: "Profile Settings",
      icon: Settings,
    },
  ];
}

const ROLE_BADGE: Record<NavUser["role"], string> = {
  admin: "bg-secondary-100 text-secondary-800",
  seller: "bg-primary-100 text-primary-800",
  user: "bg-ink-100 text-ink-700",
};

const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useLogout() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const logout = async () => {
    if (pending) return;
    setPending(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Could not log out. Please try again.");
        return;
      }
      clearAuthToken();
      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return { logout, pending };
}

export function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label={mobile ? "Mobile" : "Main"}
      className={cn("flex gap-1", mobile ? "flex-col" : "items-center")}
    >
      {NAV_LINKS.map((link) => {
        const linkClass = cn(
          "rounded-md px-3 py-2 text-sm font-medium transition-colors",
          mobile && "block py-2.5",
          isActive(link.href)
            ? "bg-primary-50 text-primary-800"
            : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
        );

        return mobile ? (
          <SheetClose
            key={link.href}
            nativeButton={false}
            render={<Link href={link.href} className={linkClass} />}
          >
            {link.label}
          </SheetClose>
        ) : (
          <Link key={link.href} href={link.href} className={linkClass}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SearchBar({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = query.trim();
    router.push(
      value
        ? `/browse-listings?search=${encodeURIComponent(value)}`
        : "/browse-listings",
    );
    onDone?.();
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search phones, furniture, bikes..."
        aria-label="Search products"
        className="h-10 bg-ink-50 pl-9 focus-visible:bg-white"
      />
    </form>
  );
}

export function UserMenu({ user }: { user: NavUser }) {
  const { logout, pending } = useLogout();
  const itemClass =
    "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-700 focus:bg-primary-50 focus:text-primary-800";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="group flex items-center gap-1.5 rounded-full border border-ink-200 bg-white py-1 pl-1 pr-2.5 outline-none transition hover:border-primary-600 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary-200"
      >
        <Avatar className="h-8 w-8 ring-2 ring-primary-100">
          <AvatarImage src={user.image} alt={user.name} />
          <AvatarFallback className="bg-primary-100 text-sm font-bold text-primary-800">
            {user.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className="h-4 w-4 text-ink-500 transition-transform duration-200 group-aria-expanded:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-xl border border-ink-100 bg-white p-1.5 shadow-lg"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 rounded-lg bg-ink-50 p-3 font-normal">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={user.image} alt="" />
              <AvatarFallback className="bg-primary-100 font-bold text-primary-800">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink-900">
                {user.name}
              </span>
              {user.email && (
                <span className="block truncate text-xs text-ink-500">
                  {user.email}
                </span>
              )}
              <span
                className={cn(
                  "mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize",
                  ROLE_BADGE[user.role],
                )}
              >
                {user.role}
              </span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5" />

        <DropdownMenuGroup>
          {getUserLinks(user).map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem
              key={label}
              nativeButton={false}
              render={<Link href={href} />}
              className={itemClass}
            >
              <Icon className="h-4 w-4 text-ink-400" aria-hidden="true" />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5" />

        <DropdownMenuItem
          onClick={logout}
          disabled={pending}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-red-600 focus:bg-red-50 focus:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type MobileMenuProps = {
  user: NavUser | null;
  logo: React.ReactNode;
  authButtons: React.ReactNode;
};

export function MobileMenu({ user, logo, authButtons }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot,
  );
  const { logout, pending } = useLogout();

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
        <Menu className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="h-6 w-6" />
      </SheetTrigger>

      <SheetContent side="right" className="w-[85vw] max-w-sm overflow-y-auto p-5">
        <SheetHeader className="p-0 text-left">
          <SheetTitle>
            <span className="block">{logo}</span>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          <SearchBar onDone={() => setOpen(false)} />
          <NavLinks mobile />

          {user ? (
            <div className="rounded-xl border border-ink-100 bg-ink-50 p-3">
              <p className="text-sm font-semibold text-ink-900">{user.name}</p>
              <p className="mb-2 text-xs capitalize text-ink-500">{user.role}</p>
              <ul className="space-y-1">
                {getUserLinks(user).map((link) => (
                  <li key={link.label}>
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link
                          href={link.href}
                          className="block rounded-md px-2 py-1.5 text-sm font-medium text-ink-700 hover:bg-white hover:text-primary-800"
                        />
                      }
                    >
                      {link.label}
                    </SheetClose>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={pending}
                onClick={async () => {
                  setOpen(false);
                  await logout();
                }}
                className="mt-2 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          ) : (
            authButtons
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}