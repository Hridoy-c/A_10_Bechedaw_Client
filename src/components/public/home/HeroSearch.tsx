"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

const CATEGORIES = [
  { value: "", label: "All categories" },
  { value: "phones", label: "Phones" },
  { value: "furniture", label: "Furniture" },
  { value: "bikes", label: "Bikes" },
  { value: "laptops", label: "Laptops" },
  { value: "appliances", label: "Appliances" },
];

export default function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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
      className="flex w-full flex-col gap-2 rounded-2xl border border-ink-200 bg-white p-2 shadow-lg shadow-ink-900/5 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What are you looking for?"
          aria-label="Search listings"
          className="h-12 rounded-xl border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="hidden h-8 w-px bg-ink-100 sm:block" aria-hidden="true" />

      <NativeSelect
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        aria-label="Category"
        className="w-full sm:w-44"
      >
        {CATEGORIES.map((c) => (
          <NativeSelectOption key={c.value} value={c.value}>
            {c.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      <button type="submit" className="btn-primary h-12 rounded-xl px-6 text-base">
        Search
      </button>
    </form>
  );
}