import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { queryUserWorkspace } from "@/lib/data/workspace";
import { queryPublicTasks } from "@/lib/data/tasks";
import { formatDateIN, formatDuration, formatINR, formatUSD, statusLabel } from "@/lib/format";
import { Badge, getStatusBadgeVariant } from "@/components/ui/badge";
import { AppIcon } from "@/components/ui/icon";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Dashboard",
};

async function DashboardBody() {
  const { userId, profile } = await getRequiredWorkspaceContext("/dashboard");
  const [{ applications, transactions }, { tasks: openTasks }] = await Promise.all([
    queryUserWorkspace(userId),
    queryPublicTasks({ pageSize: 6, sort: "highest_reward" }),
  ]);

  const activeCount = applications.filter((a) =>
    ["applied", "draft", "submitted", "under_review"].includes(a.status)
  ).length;
  const approvedCount = applications.filter((a) => a.status === "approved").length;

  return (
    <div className="flex flex-col gap-7 font-medium">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
            Dashboard
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
            Open programs, active submissions, and verified balance.
          </p>
        </div>
        <Link href="/tasks" className="btn-primary min-h-9 px-4 text-[length:var(--text-xs)] shrink-0">
          Browse tasks
        </Link>
      </div>

      {!profile.onboarding_completed ? (
        <div className="p-4 rounded-[var(--radius-card)] border border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink)]">
            Add your legal profile and bank routing details to reserve open assignments.
          </p>
          <Link href="/onboarding" className="btn-primary min-h-9 px-4 text-[length:var(--text-xs)] shrink-0">
            Finish setup
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 border-y border-[var(--color-rule)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)]">
        <div className="py-4 sm:pr-5">
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">Available balance</p>
          <p className="fig text-[length:var(--text-2xl)] font-display font-semibold text-[var(--color-ink)] mt-1">
            {formatINR(Number(profile.wallet_balance_inr))}
          </p>
        </div>
        <div className="py-4 sm:px-5">
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">Under review</p>
          <p className="fig text-[length:var(--text-2xl)] font-display font-semibold text-[var(--color-ink)] mt-1">
            {formatINR(Number(profile.pending_balance_inr))}
          </p>
        </div>
        <div className="py-4 sm:pl-5">
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">Engagements</p>
          <p className="fig text-[length:var(--text-2xl)] font-display font-semibold text-[var(--color-ink)] mt-1">
            {activeCount} active · {approvedCount} approved
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            Available tasks
          </h2>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-1 text-[length:var(--text-xs)] font-semibold text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline"
          >
            <span>See all</span>
            <AppIcon icon={ArrowRight01Icon} size={14} />
          </Link>
        </div>

        {openTasks.length === 0 ? (
          <div className="p-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)]">
              No active programs are open right now. Check back soon or browse formats.
            </p>
            <Link href="/tasks" className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)] shrink-0">
              Browse directory
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {openTasks.map((task) => (
              <Link
                key={task.id}
                href={`/tasks/${task.id}`}
                className="group p-4 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] hover:border-[var(--color-rule-2)] flex items-center justify-between gap-4 no-underline transition-colors duration-[var(--dur-micro)]"
              >
                <div className="min-w-0 flex flex-col gap-1">
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] truncate leading-[1.4] py-0.5">
                    {task.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[length:var(--text-xs)] text-[var(--color-muted)]">
                    <span>{task.category?.name || "General"}</span>
                    <span>· {formatDuration(task.estimated_time_minutes)}</span>
                    <span className="fig">· {task.available_slots} spots</span>
                  </div>
                </div>
                <div className="inline-flex items-center gap-2.5 shrink-0">
                  <div className="text-right">
                    <span className="fig text-[length:var(--text-md)] font-semibold text-[var(--color-ink)] block">
                      {formatINR(task.reward_inr_snapshot)}
                    </span>
                    {task.reward_currency === "USD" ? (
                      <span className="fig text-[11px] text-[var(--color-muted)] block">
                        {formatUSD(task.reward_amount)}
                      </span>
                    ) : null}
                  </div>
                  <AppIcon
                    icon={ArrowRight01Icon}
                    size={16}
                    className="text-[var(--color-muted)] group-hover:text-[var(--color-ink)]"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
              Recent work
            </h2>
            <Link
              href="/my-tasks"
              className="text-[length:var(--text-xs)] font-semibold text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline"
            >
              View all
            </Link>
          </div>
          {applications.length === 0 ? (
            <div className="py-6 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
              No engagements started yet. Choose a program above to begin.
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] list-none p-0 m-0">
              {applications.slice(0, 5).map((app) => (
                <li key={app.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/my-tasks?open=${app.id}`}
                      className="text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)] no-underline hover:underline truncate leading-[1.4] py-0.5 block"
                    >
                      {app.task?.title || "Assignment"}
                    </Link>
                    <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-0.5">
                      Started {formatDateIN(app.created_at)}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(app.status)}>
                    {statusLabel(app.status)}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
              Recent payments
            </h2>
            <Link
              href="/wallet"
              className="text-[length:var(--text-xs)] font-semibold text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline"
            >
              Open payouts
            </Link>
          </div>
          {transactions.length === 0 ? (
            <div className="py-6 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
              Approved milestone credits and payouts appear here.
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] list-none p-0 m-0">
              {transactions.slice(0, 5).map((tx) => (
                <li
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between gap-3 text-[length:var(--text-sm)]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--color-ink)] truncate leading-[1.4] py-0.5">
                      {tx.description}
                    </p>
                    <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                      {formatDateIN(tx.created_at)}
                    </p>
                  </div>
                  <span className="fig font-semibold text-[var(--color-ink)] shrink-0">
                    {formatINR(tx.amount_inr)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading dashboard..." />}>
      <DashboardBody />
    </Suspense>
  );
}
