import { LayoutGrid } from "lucide-react";

import PageHero, {
  HeroStats,
  type Crumb,
  type HeroStat,
} from "@/components/public/shared/PageHero";

type HeroProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  crumbs?: Crumb[];
  stats?: HeroStat[];
};

const DEFAULT_CRUMBS: Crumb[] = [{ label: "Home", href: "/" }, { label: "Categories" }];

export default function Hero({
  title,
  subtitle,
  eyebrow = "Curated collections",
  crumbs = DEFAULT_CRUMBS,
  stats,
}: HeroProps) {
  return (
    <PageHero
      crumbs={crumbs}
      eyebrow={eyebrow}
      icon={LayoutGrid}
      title={title}
      subtitle={subtitle}
      headingId="categories-heading"
    >
      {stats && stats.length > 0 && <HeroStats items={stats} />}
    </PageHero>
  );
}