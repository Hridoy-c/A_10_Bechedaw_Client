"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut, Menu, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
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
import { cn } from "@/lib/utils";

export type NavUser = {
  name: string;
  role: "admin" | "user" | "seller";
  image?: string;
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function getUserLinks(user: NavUser) {
  const base = `/dashboard/${user.role}`;

  return [
    { href: base, label: "Dashboard" },
    ...(user.role === "seller"
      ? [{ href: "/dashboard/seller/listings", label: "My Listings" }]
      : []),
    {
      href:
        user.role === "seller"
          ? "/dashboard/seller/purchases"
          : "/dashboard/user/orders",
      label: "My Orders",
    },
    { href: `${base}/profile`, label: "Profile Settings" },
  ];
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
        const item = (
          <Link
            href={link.href}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              mobile && "py-2.5",
              isActive(link.href)
                ? "bg-primary-50 text-primary-800"
                : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
            )}
          >
            {link.label}
          </Link>
        );

        return mobile ? (
          <SheetClose  key={link.href}>
            {item}
          </SheetClose>
        ) : (
          <div key={link.href}>{item}</div>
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
    router.push(value ? `/listings?search=${encodeURIComponent(value)}` : "/listings");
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
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-ink-200 bg-white py-1 pl-1 pr-2.5 outline-none transition hover:border-primary-600 focus-visible:ring-2 focus-visible:ring-primary-200">
        <Avatar className="h-8 w-8">
          <AvatarImage src={user.image} alt={user.name} />
          <AvatarFallback className="bg-primary-100 text-sm font-bold text-primary-800">
            {user.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className="h-4 w-4 text-ink-500" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
          <p className="text-xs capitalize text-ink-500">{user.role}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {getUserLinks(user).map((link) => (
          <DropdownMenuItem key={link.label} >
            <Link href={link.href} className="cursor-pointer">
              {link.label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600">
          <LogOut className="h-4 w-4" />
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
        <Menu className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger >
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-[85vw] max-w-sm overflow-y-auto p-5">
        <SheetHeader className="p-0 text-left">
          <SheetTitle>
            <div>{logo}</div>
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
                    <SheetClose >
                      <Link
                        href={link.href}
                        className="block rounded-md px-2 py-1.5 text-sm font-medium text-ink-700 hover:bg-white hover:text-primary-800"
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            authButtons
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}