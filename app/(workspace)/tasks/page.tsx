import React, { Suspense } from "react";
import Link from "next/link";
import { queryPublicTasks } from "@/lib/data/tasks";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { MarketplaceFilters } from "@/components/tasks/marketplace-filters";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { PageLoader } from "@/components/ui/loader";
import { formatDateIN, formatDuration, formatINR, formatUSD, statusLabel } from "@/lib/format";

export const metadata = {
  title: "Browse tasks",
  description: "Active collection briefs and domain evaluations inside your workspace.",
};

const FORMAT_GUIDE = [
  {
    format: "Environmental Vision",
    scope: "Outdoor daylight imagery of commercial corridors, storefronts, and local scenes",
    deliverable: "Unedited still image batches",
  },
  {
    format: "Multilingual Acoustics",
    scope: "Quiet indoor spoken sets in Hindi, Tamil, Telugu, Kannada, or English",
    deliverable: "Clean WAV/M4A voice clips",
  },
  {
    format: "Procedural Video",
    scope: "Stabilized horizontal sequences documenting physical workflows",
    deliverable: "Continuous 1080p video clips",
  },
];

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

  const [{ profile }, taskData] = await Promise.all([
    getRequiredWorkspaceContext("/tasks"),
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
  const hasActiveFilter = Boolean(
    params.search || params.category || params.difficulty || params.minReward
  );

  return (
    <div className="flex flex-col gap-7">
      {!profile.onboarding_completed ? (
        <div className="p-4 rounded-[var(--radius-card)] border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">
            Complete profile and bank setup before reserving engagements.
          </p>
          <Link href="/onboarding" className="btn-primary min-h-9 px-4 text-[length:var(--text-xs)] shrink-0">
            Finish setup
          </Link>
        </div>
      ) : null}

      <MarketplaceFilters categories={taskData.categories} />

      {taskData.tasks.length === 0 ? (
        <div className="flex flex-col gap-8">
          <EmptyState
            title={
              hasActiveFilter
                ? "No engagements match those filters"
                : "New briefs are scheduled regularly"
            }
            description={
              hasActiveFilter
                ? "Reset filters to view all currently open programs."
                : "Programs publish in regional cohorts. Ensure profile setup is complete so starter spots unlock immediately."
            }
            action={
              hasActiveFilter ? (
                <Link href="/tasks" className="btn-secondary">
                  Clear filters
                </Link>
              ) : (
                <Link href="/dashboard" className="btn-secondary">
                  Back to dashboard
                </Link>
              )
            }
          />

          <div className="flex flex-col gap-3">
            <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
              Collection modalities
            </h2>
            <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {FORMAT_GUIDE.map((item) => (
                <div
                  key={item.format}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 items-baseline text-[length:var(--text-sm)]"
                >
                  <span className="md:col-span-3 font-semibold text-[var(--color-ink)]">
                    {item.format}
                  </span>
                  <span className="md:col-span-5 text-[var(--color-ink-2)]">{item.scope}</span>
                  <span className="md:col-span-4 text-[var(--color-muted)] md:text-right">
                    {item.deliverable}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-[length:var(--text-xs)] text-[var(--color-muted)]">
            <span className="fig">
              Page {taskData.page} of {totalPages} · {taskData.total} programs active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {taskData.tasks.map((task) => (
              <article
                key={task.id}
                className="bg-[var(--color-cotton)] border border-[var(--color-rule)] rounded-[var(--radius-card)] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[length:var(--text-xs)] text-[var(--color-muted)] font-semibold">
                      {task.category?.name || "General"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {task.is_starter_task ? <Badge variant="accent">Starter</Badge> : null}
                      <Badge variant="neutral">{statusLabel(task.status)}</Badge>
                    </div>
                  </div>

                  <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="no-underline hover:text-[var(--color-accent)] transition-colors"
                    >
                      {task.title}
                    </Link>
                  </h2>

                  <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] line-clamp-3">
                    {task.short_description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--color-rule)] flex items-end justify-between gap-4">
                  <div>
                    <p className="fig text-[length:var(--text-lg)] font-semibold text-[var(--color-ink)]">
                      {formatINR(task.reward_inr_snapshot)}
                    </p>
                    <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                      {task.reward_currency === "USD" ? `${formatUSD(task.reward_amount)} · ` : ""}
                      {formatDuration(task.estimated_time_minutes)} · {task.available_slots} spots
                    </p>
                  </div>

                  <div className="text-right">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)]"
                    >
                      View brief
                    </Link>
                    <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
                      Due {formatDateIN(task.deadline)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="pt-4 flex items-center justify-center gap-3">
              {page > 1 ? (
                <Link
                  href={`/tasks?${new URLSearchParams({
                    ...params,
                    page: String(page - 1),
                  }).toString()}`}
                  className="btn-secondary min-h-9 px-4 text-[length:var(--text-sm)]"
                >
                  Previous
                </Link>
              ) : null}
              <span className="fig text-[length:var(--text-sm)] text-[var(--color-muted)]">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={`/tasks?${new URLSearchParams({
                    ...params,
                    page: String(page + 1),
                  }).toString()}`}
                  className="btn-secondary min-h-9 px-4 text-[length:var(--text-sm)]"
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
    <div className="flex flex-col gap-6 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Browse tasks
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Inspect brief requirements, time commitments, and milestone rates before booking.
        </p>
      </div>

      <Suspense fallback={<PageLoader label="Loading open briefs..." />}>
        <MarketplaceContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
