import React, { Suspense } from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/layout/public-page-shell";
import { queryPublicTasks } from "@/lib/data/tasks";
import { getUserContext } from "@/lib/auth/session";
import { MarketplaceFilters } from "@/components/tasks/marketplace-filters";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { formatDateIN, formatDuration, formatINR, formatUSD, statusLabel } from "@/lib/format";

export const metadata = {
  title: "Explore tasks",
  description: "Browse verified real-world mobile tasks with transparent payouts.",
};

async function MarketplaceContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    difficulty?: string;
    minReward?: string;
    maxTime?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const sort = params.sort === "highest_reward" ? "highest_reward" : "newest";

  const [ctx, taskData] = await Promise.all([
    getUserContext(),
    queryPublicTasks({
      search: params.search,
      category: params.category,
      difficulty: params.difficulty,
      minReward: params.minReward ? Number(params.minReward) : undefined,
      maxTime: params.maxTime ? Number(params.maxTime) : undefined,
      sort,
      page,
      pageSize: 12,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(taskData.total / taskData.pageSize));

  return (
    <div className="flex flex-col gap-6">
      {ctx.userId && ctx.profile && !ctx.profile.onboarding_completed ? (
        <div className="p-4 rounded-[var(--radius-card)] border border-accent/50 bg-cotton flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[var(--text-sm)] text-ink">
            Complete your mandatory three-step onboarding before applying to tasks.
          </p>
          <Link
            href="/onboarding"
            className="btn-ink min-h-9 px-4 inline-flex items-center justify-center text-[var(--text-sm)] font-medium no-underline shrink-0"
          >
            Finish onboarding
          </Link>
        </div>
      ) : null}

      <MarketplaceFilters categories={taskData.categories} />

      {!taskData.configured ? (
        <EmptyState
          title="Supabase database not connected yet"
          description="Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and run the SQL migrations + seed script to browse tasks."
        />
      ) : taskData.tasks.length === 0 ? (
        <EmptyState
          title="No matching tasks found"
          description="Try clearing filters or broadening your minimum reward or duration range."
          action={
            <Link
              href="/tasks"
              className="btn-card min-h-10 px-4 inline-flex items-center justify-center text-[var(--text-sm)] font-medium no-underline"
            >
              Clear filters
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-[var(--text-xs)] text-muted">
            <span className="fig">
              Showing page {taskData.page} of {totalPages} ({taskData.total} active tasks)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {taskData.tasks.map((task) => (
              <article
                key={task.id}
                className="bg-cotton border border-rule rounded-[var(--radius-card)] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-xs)] text-muted font-medium">
                      {task.category?.name || "General"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {task.is_starter_task ? <Badge variant="accent">Starter task</Badge> : null}
                      <Badge variant="neutral">{statusLabel(task.status)}</Badge>
                    </div>
                  </div>

                  <h2 className="text-[var(--text-lg)] font-semibold text-ink leading-snug">
                    <Link href={`/tasks/${task.id}`} className="no-underline hover:underline">
                      {task.title}
                    </Link>
                  </h2>

                  <p className="text-[var(--text-sm)] text-ink-2 line-clamp-3">
                    {task.short_description}
                  </p>
                </div>

                <div className="pt-4 border-t border-rule flex flex-col gap-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="fig text-[var(--text-xl)] font-semibold text-ink">
                        {formatINR(task.reward_inr_snapshot)}
                      </p>
                      {task.reward_currency === "USD" ? (
                        <p className="fig text-[var(--text-xs)] text-muted">
                          {formatUSD(task.reward_amount)} USD snapshot
                        </p>
                      ) : null}
                    </div>
                    <div className="text-right text-[var(--text-xs)] text-muted">
                      <p>{formatDuration(task.estimated_time_minutes)}</p>
                      <p className="capitalize">{task.difficulty}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[var(--text-xs)] text-muted">
                    <span className="fig">{task.available_slots} slots available</span>
                    {task.deadline ? <span>Due {formatDateIN(task.deadline)}</span> : <span>Open deadline</span>}
                  </div>

                  <Link
                    href={`/tasks/${task.id}`}
                    className="btn-card min-h-10 px-4 inline-flex items-center justify-center text-[var(--text-sm)] font-medium no-underline w-full"
                  >
                    View details &amp; apply
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3 pt-4">
              {page > 1 ? (
                <Link
                  href={`/tasks?${new URLSearchParams({ ...params, page: String(page - 1) }).toString()}`}
                  className="btn-card min-h-10 px-4 inline-flex items-center text-[var(--text-sm)] no-underline"
                >
                  Previous
                </Link>
              ) : null}
              <span className="fig text-[var(--text-sm)] text-muted">
                Page {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={`/tasks?${new URLSearchParams({ ...params, page: String(page + 1) }).toString()}`}
                  className="btn-card min-h-10 px-4 inline-flex items-center text-[var(--text-sm)] no-underline"
                >
                  Next
                </Link>
              ) : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export default function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    difficulty?: string;
    minReward?: string;
    maxTime?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  return (
    <PublicPageShell>
      <section className="py-10 sm:py-14 border-b border-rule bg-paper-2">
        <div className="container">
          <h1 className="text-[var(--text-section)] text-ink">Task marketplace</h1>
          <p className="lead text-ink-2 mt-2">
            Browse verified mobile assignments. Rewards are locked upfront before you apply.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="container">
          <Suspense fallback={<div className="h-96 bg-paper-2 rounded-[var(--radius-card)] animate-pulse" />}>
            <MarketplaceContent searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </PublicPageShell>
  );
}
