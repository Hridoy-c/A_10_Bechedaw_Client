import Link from "next/link";
import {
  Armchair,
  BadgeCheck,
  Bike,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Tag,
  type LucideIcon,
} from "lucide-react";
import HeroSearch from "./HeroSearch";


const POPULAR = [
  { href: "/categories/phones", label: "Phones" },
  { href: "/categories/furniture", label: "Furniture" },
  { href: "/categories/bikes", label: "Bikes" },
  { href: "/categories/laptops", label: "Laptops" },
];

const TRUST = [
  { icon: ShieldCheck, label: "Verified sellers" },
  { icon: MessageCircle, label: "Chat before you pay" },
  { icon: Tag, label: "Free to list" },
];

type PreviewCardProps = {
  icon: LucideIcon;
  tile: string;
  title: string;
  price: string;
  place: string;
  condition: string;
  className?: string;
};

function PreviewCard({
  icon: Icon,
  tile,
  title,
  price,
  place,
  condition,
  className = "",
}: PreviewCardProps) {
  return (
    <div
      className={`absolute w-64 rounded-2xl border border-ink-100 bg-white p-3 shadow-xl shadow-ink-900/10 sm:w-72 ${className}`}
    >
      <div
        className={`flex h-36 items-center justify-center rounded-xl sm:h-40 ${tile}`}
      >
        <Icon className="h-14 w-14" strokeWidth={1.5} />
      </div>
      <div className="px-1 pb-1 pt-3">
        <div className="flex items-start justify-between gap-3">
          <p className="font-semibold leading-snug text-ink-900">{title}</p>
          <p className="shrink-0 font-extrabold text-primary-700">{price}</p>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-ink-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {place}
          </span>
          <span className="rounded-full bg-ink-50 px-2 py-0.5 font-medium text-ink-700">
            {condition}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-ink-100 bg-ink-50/60">
      {/* Quiet dot grid that fades out toward the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(var(--color-ink-200)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="relative mx-auto grid w-full max-w-[85vw] items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:py-28">
        {/* Left: message + search */}
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-sm font-medium text-primary-800">
            <BadgeCheck className="h-4 w-4" />
            Every seller is checked before they can list
          </p>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
            Sell what you don&rsquo;t use. Find what you need, close to home.
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">
            Bechedaw is a marketplace for second-hand phones, furniture, bikes
            and more. Post a listing in minutes, or message a seller near you
            before you spend anything.
          </p>

          <div className="mt-8">
            <HeroSearch />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-500">Popular:</span>
            {POPULAR.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-ink-200 bg-white px-3 py-1 font-medium text-ink-700 transition-colors hover:border-primary-600 hover:text-primary-700"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/browse-listings" className="btn-primary">
              Browse listings
            </Link>
            <Link href="/register" className="btn-secondary">
              Start selling
            </Link>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-ink-200 pt-6">
            {TRUST.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-ink-700"
              >
                <Icon className="h-5 w-5 text-primary-600" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: stacked sample listings (decorative) */}
        <div
          aria-hidden="true"
          className="relative mx-auto hidden h-[460px] w-full max-w-md sm:block lg:h-[500px]"
        >
          <PreviewCard
            icon={Armchair}
            tile="bg-secondary-100 text-secondary-700"
            title="Standing desk, oak"
            price="৳9,500"
            place="Dhaka"
            condition="Good"
            className="left-0 top-2 -rotate-6 motion-safe:animate-in motion-safe:fade-in duration-700"
          />
          <PreviewCard
            icon={Bike}
            tile="bg-ink-100 text-ink-700"
            title="Hybrid bike, 21 speed"
            price="৳17,000"
            place="Sylhet"
            condition="Used"
            className="right-0 top-32 rotate-6 motion-safe:animate-in motion-safe:fade-in duration-700 delay-150 fill-mode-both"
          />
          <PreviewCard
            icon={Smartphone}
            tile="bg-primary-100 text-primary-700"
            title="iPhone 13, 128 GB"
            price="৳58,000"
            place="Chattogram"
            condition="Like new"
            className="inset-x-0 top-48 z-10 mx-auto motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 duration-700 delay-300 fill-mode-both"
          />

          <div className="absolute bottom-6 left-0 z-20 flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-500 delay-700 fill-mode-both">
            <MessageCircle className="h-4 w-4 text-secondary-300" />
            Seller replied 2 min ago
          </div>
        </div>
      </div>
    </section>
  );
}