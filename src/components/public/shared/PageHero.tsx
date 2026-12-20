import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };
export type HeroStat = { label: string; value: string };

type PageHeroProps = {
  crumbs: Crumb[];
  title: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: LucideIcon;
  headingId?: string;
  children?: ReactNode;
};

/** Shared dark hero used by Categories, About and Contact. */
export default function PageHero({
  crumbs,
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  headingId = "page-heading",
  children,
}: PageHeroProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-ink-800 to-primary-900"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-secondary-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-primary-400/15 blur-3xl"
      />

      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-300">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 && (
                    <ChevronRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                  )}
                  {isLast || !crumb.href ? (
                    <span
                      aria-current={isLast ? "page" : undefined}
                      className={isLast ? "font-medium text-secondary-300" : undefined}
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link href={crumb.href} className="transition-colors hover:text-white">
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {eyebrow && (
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-primary-300/30 bg-primary-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-100">
            {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
            {eyebrow}
          </span>
        )}

        <h1
          id={headingId}
          className="mt-4 max-w-3xl font-heading text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-5xl"
        >
          {title}
        </h1>

        {subtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-200 sm:text-lg">
            {subtitle}
          </p>
        )}

        {children}
      </div>
    </section>
  );
}

/** Translucent stat tiles that sit under the hero text. */
export function HeroStats({ items }: { items: HeroStat[] }) {
  return (
    <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm"
        >
          <dt className="text-xs font-medium uppercase tracking-wide text-ink-300">
            {item.label}
          </dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums text-white">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}