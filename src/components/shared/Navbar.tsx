import Link from "next/link";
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

// Reads the Better Auth session on the server, so there is no logged-out
// flash and no session request from the browser.
async function getNavUser(): Promise<NavUser | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return null;

    const { name, email, image, role } = session.user as {
      name?: string;
      email?: string;
      image?: string | null;
      role?: string;
    };

    if (!ROLES.includes(role as NavUser["role"])) return null;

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

export default async function Navbar() {
  const user = await getNavUser();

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
      </div>
    </header>
  );
}