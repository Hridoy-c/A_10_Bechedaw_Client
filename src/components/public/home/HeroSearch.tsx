"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { getActiveCategories } from "@/lib/api/categories";

type CategoryOption = { slug: string; name: string };

export default function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    getActiveCategories()
      .then((result) => {
        if (!cancelled) setCategories(result.data.map(({ slug, name }) => ({ slug, name })));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (category) params.set("category", category);
    const qs = params.toString();
    router.push(qs ? `/browse-listings?${qs}` : "/browse-listings");
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-2 rounded-2xl border border-ink-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search phones, furniture, bikes..."
          aria-label="Search listings"
          className="h-11 rounded-xl border-0 bg-transparent pl-10 text-base text-ink-900 shadow-none placeholder:text-ink-400 focus-visible:ring-0 sm:text-sm"
        />
      </div>

      <div className="hidden h-7 w-px bg-ink-100 sm:block" aria-hidden="true" />

      <NativeSelect
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        aria-label="Category"
        className="w-full sm:w-44 [&>select]:h-11 [&>select]:rounded-xl [&>select]:border-ink-200 sm:[&>select]:border-0 [&>select]:px-3 [&>select]:text-sm [&>select]:font-medium [&>select]:text-ink-700"
      >
        <NativeSelectOption value="">All categories</NativeSelectOption>
        {categories.map((c) => (
          <NativeSelectOption key={c.slug} value={c.slug}>
            {c.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      <button type="submit" className="btn-primary h-11 shrink-0 rounded-xl px-6 text-sm">
        Search
      </button>
    </form>
  );
}