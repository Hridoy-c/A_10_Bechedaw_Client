import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Package,
  PlusCircle,
  ShoppingBag,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { DashboardRole } from "@/lib/dashboard-role";

type OverviewCard = {
  title: string;
  description: string;
  icon: LucideIcon;
  href?: string;
  action?: string;
};

const CONTENT: Record<
  DashboardRole,
  { eyebrow: string; title: string; description: string; cards: OverviewCard[] }
> = {
  buyer: {
    eyebrow: "Buyer dashboard",
    title: "Welcome to your buying space",
    description:
      "Browse listings and keep track of your purchases in one place.",
    cards: [
      {
        title: "Browse listings",
        description: "Find useful items from sellers in your community.",
        icon: ShoppingBag,
        href: "/browse-listings",
        action: "Browse now",
      },
      {
        title: "My orders",
        description: "Track your purchases and review delivered items.",
        icon: ClipboardList,
        href: "/dashboard/buyer/orders",
        action: "View orders",
      },
      {
        title: "Become a seller",
        description: "Apply to sell items to buyers in your community.",
        icon: Package,
        href: "/register",
        action: "Get started",
      },
    ],
  },
  seller: {
    eyebrow: "Seller dashboard",
    title: "Welcome to your selling space",
    description:
      "Manage your listings, update your storefront details, and review selling activity.",
    cards: [
      {
        title: "My listings",
        description: "Create, review, edit, and remove the items you sell.",
        icon: Package,
        href: "/dashboard/seller/listings",
        action: "Manage listings",
      },
      {
        title: "Create listing",
        description: "Add a new item for sale with photos and category details.",
        icon: PlusCircle,
        href: "/dashboard/seller/listings/create",
        action: "Add an item",
      },
      {
        title: "My sales",
        description: "View buyer orders and mark paid items as delivered.",
        icon: ClipboardList,
        href: "/dashboard/seller/sales",
        action: "View sales",
      },
      {
        title: "Profile settings",
        description: "Update your contact and business details for buyers.",
        icon: UserCog,
        href: "/dashboard/seller/profile",
        action: "Edit profile",
      },
    ],
  },
  admin: {
    eyebrow: "Admin dashboard",
    title: "Welcome to the admin space",
    description:
      "Review users, listings, and marketplace orders in one place.",
    cards: [
      {
        title: "Users",
        description: "Manage buyer and seller accounts across the platform.",
        icon: Users,
        href: "/dashboard/admin/users",
        action: "Manage users",
      },
      {
        title: "Listings",
        description: "Approve, inspect, and moderate submitted listings.",
        icon: Package,
        href: "/dashboard/admin/listings",
        action: "Manage listings",
      },
      {
        title: "Orders",
        description: "Monitor platform orders and delivery status.",
        icon: ClipboardList,
        href: "/dashboard/admin/orders",
        action: "Manage orders",
      },
    ],
  },
};

export default function DashboardOverview({ role }: { role: DashboardRole }) {
  const content = CONTENT[role];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-ink-900 p-6 text-white shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-secondary-400">{content.eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {content.title}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-200 sm:text-base">
          {content.description}
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {content.cards.map(({ title, description, icon: Icon, href, action }) => (
          <section
            key={title}
            className="flex flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-sm"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-ink-900">{title}</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-600">
              {description}
            </p>
            {href && action && (
              <Link
                href={href}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                {action}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
