
import Link from "next/link";
import { Suspense } from "react";
import { headers } from "next/headers";
import { Tag } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";

import {
  MobileMenu,
  NavLinks,
  SearchBar,
  UserMenu,
  type NavUser,
} from "./NavbarClient";

const ROLES: NavUser["role"][] = ["admin", "user", "seller"];

function Logo() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5"
      aria-label="Bechedaw.com home"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-700 text-white shadow-sm">
        <Tag className="h-5 w-5" />
      </span>

      <span className="text-xl font-extrabold tracking-tight text-ink-900">
        Bechedaw<span className="text-secondary-500">.com</span>
      </span>
    </Link>
  );
}

function AuthButtons({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-9 border-ink-200 px-4 text-sm font-semibold text-ink-800 hover:border-primary-600 hover:bg-primary-50/50 hover:text-primary-800",
        )}
      >
        Login
      </Link>

      <Link
        href="/register"
        className={cn(
          buttonVariants({ variant: "default" }),
          "h-9 bg-primary-700 px-4 text-sm font-semibold text-white hover:bg-primary-800",
        )}
      >
        Register
      </Link>
    </div>
  );
}





async function getNavUser(): Promise<NavUser | null> {
  // IMPORTANT:
  // Keep headers() outside try/catch.
  // This allows Next.js Suspense to handle request-time rendering.
  const requestHeaders = await headers();

  try {
    const session = await auth.api.getSession({
      headers: requestHeaders,
    });

    if (!session) return null;

    const { name, email, image, role } = session.user as {
      name?: string;
      email?: string;
      image?: string | null;
      role?: string;
    };

    if (!ROLES.includes(role as NavUser["role"])) {
      return null;
    }

    return {
      name: name || "User",
      email: email || undefined,
      image: image ?? undefined,
      role: role as NavUser["role"],
    };
  } catch (error) {
    console.error("[navbar] failed to load session:", error);
    return null;
  }
}


function AccountControls({ user }: { user: NavUser | null }) {
  return (
    <>
      <div className="hidden items-center gap-2 lg:flex">
        {user ? (
          <UserMenu user={user} />
        ) : (
          <AuthButtons className="flex items-center gap-2" />
        )}
      </div>

      <MobileMenu
        user={user}
        logo={<Logo />}
        authButtons={<AuthButtons className="grid grid-cols-2 gap-2" />}
      />
    </>
  );
}

async function NavbarAccount() {
  const user = await getNavUser();

  return <AccountControls user={user} />;
}

function NavbarAccountFallback() {
  return <AccountControls user={null} />;
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[85vw] items-center justify-between gap-4">
        <Logo />

        <div className="hidden lg:block">
          <NavLinks />
        </div>

        <div className="hidden w-full max-w-xs xl:block">
          <SearchBar />
        </div>

        <Suspense fallback={<NavbarAccountFallback />}>
          <NavbarAccount />
        </Suspense>
      </div>
    </header>
  );
}
