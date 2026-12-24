"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FilterHorizontalIcon, Search01Icon } from "@hugeicons/core-free-icons";
import type { Category } from "@/lib/types/database";
import { AppIcon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export function MarketplaceFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [difficulty, setDifficulty] = useState(searchParams.get("difficulty") ?? "");
  const [minReward, setMinReward] = useState(searchParams.get("minReward") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (difficulty) params.set("difficulty", difficulty);
    if (minReward) params.set("minReward", minReward);
    if (sort && sort !== "newest") params.set("sort", sort);
    const qs = params.toString();
    router.push(qs ? `/tasks?${qs}` : "/tasks");
  }

  function clearFilters() {
    setSearch("");
    setCategory("");
    setDifficulty("");
    setMinReward("");
    setSort("newest");
    router.push("/tasks");
  }

  const hasFilters = Boolean(search || category || difficulty || minReward || sort !== "newest");

  return (
    <form
      onSubmit={applyFilters}
      className="p-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <label
            htmlFor="task-search"
            className="text-[length:var(--text-xs)] font-semibold text-[var(--color-muted)]"
          >
            Search tasks
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-[var(--color-muted)] pointer-events-none">
              <AppIcon icon={Search01Icon} size={16} />
            </span>
            <input
              id="task-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Photos, Hindi voice, videos..."
              className="h-10 w-full pl-9 pr-3 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule-2)] text-[length:var(--text-sm)] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] outline-2 outline-transparent outline-offset-[-3px] focus-visible:outline-[var(--color-focus)]"
            />
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="task-category"
            className="text-[length:var(--text-xs)] font-semibold text-[var(--color-muted)]"
          >
            Category
          </label>
          <select
            id="task-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 w-full px-3 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule-2)] text-[length:var(--text-sm)] text-[var(--color-ink)]"
          >
            <option value="">All types</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="task-difficulty"
            className="text-[length:var(--text-xs)] font-semibold text-[var(--color-muted)]"
          >
            Level
          </label>
          <select
            id="task-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="h-10 w-full px-3 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule-2)] text-[length:var(--text-sm)] text-[var(--color-ink)]"
          >
            <option value="">All levels</option>
            <option value="starter">Starter</option>
            <option value="standard">Standard</option>
            <option value="specialist">Specialist</option>
          </select>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="task-sort"
            className="text-[length:var(--text-xs)] font-semibold text-[var(--color-muted)]"
          >
            Sort by
          </label>
          <select
            id="task-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 w-full px-3 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule-2)] text-[length:var(--text-sm)] text-[var(--color-ink)]"
          >
            <option value="newest">Newest</option>
            <option value="highest_reward">Highest pay</option>
          </select>
        </div>

        <div className="lg:col-span-2 flex items-center gap-2">
          <Button type="submit" size="app" className="w-full">
            <AppIcon icon={FilterHorizontalIcon} size={16} />
            <span>Filter</span>
          </Button>
          {hasFilters ? (
            <Button type="button" variant="ghost" size="app" onClick={clearFilters}>
              Reset
            </Button>
          ) : null}
        </div>
      </div>
    </form>
  );
}
