import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Package,
  ShoppingBag,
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
        description: "Order tracking appears here when the orders API is connected.",
        icon: ClipboardList,
      },
      {
        title: "Become a seller",
        description: "Seller applications appear here when approval is available.",
        icon: Package,
      },
    ],
  },
  seller: {
    eyebrow: "Seller dashboard",
    title: "Welcome to your selling space",
    description:
      "Manage what you offer and review activity as the marketplace APIs connect.",
    cards: [
      {
        title: "My listings",
        description: "Listing tools appear here when the catalog API is connected.",
        icon: Package,
      },
      {
        title: "Sales",
        description: "Sales reporting appears here when orders are connected.",
        icon: ClipboardList,
      },
      {
        title: "Browse listings",
        description: "See what else is available in the marketplace.",
        icon: ShoppingBag,
        href: "/browse-listings",
        action: "Browse now",
      },
    ],
  },
  admin: {
    eyebrow: "Admin dashboard",
    title: "Welcome to the admin space",
    description:
      "Moderation and management tools appear here when their APIs are connected.",
    cards: [
      {
        title: "Users",
        description: "User management appears here when the users API is connected.",
        icon: Users,
      },
      {
        title: "Listings",
        description: "Listing review appears here when the catalog API is connected.",
        icon: Package,
      },
      {
        title: "Orders",
        description: "Order oversight appears here when the orders API is connected.",
        icon: ClipboardList,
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
