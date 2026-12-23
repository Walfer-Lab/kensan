import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckSquare, Clock, Layers, Smartphone } from "lucide-react";
import { PublicPageShell } from "@/components/layout/public-page-shell";
import { queryPublicTaskById } from "@/lib/data/tasks";
import { getUserContext } from "@/lib/auth/session";
import { createServerSupabase } from "@/lib/supabase/server";
import { ApplyButton } from "@/components/tasks/apply-button";
import { Badge } from "@/components/ui/badge";
import { formatDateIN, formatDuration, formatINR, formatUSD } from "@/lib/format";

function isTaskDeadlineExpired(deadline: string | null): boolean {
  if (!deadline) return false;
  return new Date(deadline).getTime() <= Date.now();
}

async function TaskDetailContent({ taskId }: { taskId: string }) {
  const [{ task, configured }, ctx] = await Promise.all([
    queryPublicTaskById(taskId),
    getUserContext(),
  ]);

  if (!configured) {
    return (
      <div className="container py-14">
        <div className="cotton-stock p-8 max-w-2xl">
          <h1 className="text-[var(--text-title)] text-ink">Database configuration required</h1>
          <p className="text-[var(--text-md)] text-ink-2 mt-2">
            Configure Supabase environment variables and run the SQL schema migrations to view individual tasks.
          </p>
        </div>
      </div>
    );
  }

  if (!task) {
    notFound();
  }

  let existingApplication: { id: string; status: string } | null = null;
  if (ctx.userId) {
    const supabase = await createServerSupabase();
    if (supabase) {
      const { data: app } = await supabase
        .from("task_applications")
        .select("id, status")
        .eq("task_id", task.id)
        .eq("user_id", ctx.userId)
        .maybeSingle();
      existingApplication = app ?? null;
    }
  }

  const isExpired = isTaskDeadlineExpired(task.deadline);
  const fields = task.submission_schema?.fields ?? [];

  return (
    <div className="container py-10 sm:py-14">
      <div className="mb-6">
        <Link href="/tasks" className="text-[var(--text-sm)] text-muted hover:text-ink underline underline-offset-4">
          Back to task marketplace
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main details */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">{task.category?.name || "General"}</Badge>
              <Badge variant="neutral" className="capitalize">
                {task.difficulty}
              </Badge>
              {task.is_starter_task ? <Badge variant="accent">Starter task eligible</Badge> : null}
            </div>
            <h1 className="text-[var(--text-section)] text-ink">{task.title}</h1>
            <p className="lead text-ink-2">{task.description}</p>
          </div>

          <div className="bg-cotton border border-rule rounded-[var(--radius-card)] p-6 flex flex-col gap-4">
            <h2 className="text-[var(--text-title)] text-ink">Step-by-step instructions</h2>
            <div className="text-[var(--text-md)] text-ink-2 whitespace-pre-line leading-relaxed">
              {task.instructions}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-cotton border border-rule rounded-[var(--radius-card)] p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <Smartphone className="h-4 w-4 text-accent-2" aria-hidden="true" />
                <h3>Required equipment</h3>
              </div>
              <ul className="list-disc pl-5 text-[var(--text-sm)] text-ink-2 flex flex-col gap-1.5">
                {task.required_equipment.map((eq) => (
                  <li key={eq}>{eq}</li>
                ))}
              </ul>
            </div>

            <div className="bg-cotton border border-rule rounded-[var(--radius-card)] p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <CheckSquare className="h-4 w-4 text-accent-2" aria-hidden="true" />
                <h3>Expected deliverables</h3>
              </div>
              <ul className="list-disc pl-5 text-[var(--text-sm)] text-ink-2 flex flex-col gap-1.5">
                {task.expected_deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-cotton border border-rule rounded-[var(--radius-card)] p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <Layers className="h-4 w-4 text-accent-2" aria-hidden="true" />
              <h3>Submission requirements ({fields.length} fields)</h3>
            </div>
            <ul className="divide-y divide-rule list-none p-0 m-0 text-[var(--text-sm)]">
              {fields.map((f) => (
                <li key={f.id} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-ink font-medium">{f.label}</span>
                  <span className="text-muted text-[var(--text-xs)]">
                    {f.required ? "Required" : "Optional"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {task.warnings.length > 0 ? (
            <div className="p-5 rounded-[var(--radius-card)] border border-error/30 bg-cotton flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-error font-semibold text-[var(--text-sm)]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Important submission warnings</span>
              </div>
              <ul className="list-disc pl-5 text-[var(--text-sm)] text-ink-2 flex flex-col gap-1">
                {task.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/* Sticky sidebar summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="cotton-stock p-6 flex flex-col gap-5">
            <div className="pb-4 border-b border-rule">
              <p className="text-[var(--text-xs)] text-muted">Approved payout</p>
              <p className="fig text-[var(--text-2xl)] font-semibold text-ink mt-1">
                {formatINR(task.reward_inr_snapshot)}
              </p>
              {task.reward_currency === "USD" && task.usd_inr_rate ? (
                <p className="fig text-[var(--text-xs)] text-muted mt-1">
                  {formatUSD(task.reward_amount)} USD converted at ₹{task.usd_inr_rate}/USD
                </p>
              ) : null}
            </div>

            <dl className="flex flex-col gap-3 text-[var(--text-sm)]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted flex items-center gap-1.5">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>Estimated time</span>
                </dt>
                <dd className="font-medium text-ink">{formatDuration(task.estimated_time_minutes)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Remaining slots</dt>
                <dd className="fig font-medium text-ink">
                  {task.available_slots} / {task.total_slots}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Submission deadline</dt>
                <dd className="font-medium text-ink">{formatDateIN(task.deadline)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Eligibility</dt>
                <dd className="font-medium text-ink">
                  18+ · Onboarded
                </dd>
              </div>
            </dl>

            <div className="pt-2">
              <ApplyButton
                taskId={task.id}
                isAuthenticated={Boolean(ctx.userId)}
                onboardingCompleted={Boolean(ctx.profile?.onboarding_completed)}
                existingApplication={existingApplication}
                availableSlots={task.available_slots}
                isExpired={isExpired}
              />
            </div>

            {task.requires_platform_fee ? (
              <p className="text-[var(--text-xs)] text-muted leading-relaxed">
                Requires completed first task and account verification for ongoing access.
              </p>
            ) : (
              <p className="text-[var(--text-xs)] text-muted leading-relaxed">
                Open as your starter assignment right after onboarding.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TaskDetailPage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  return (
    <PublicPageShell>
      <Suspense fallback={<div className="container py-12 h-96 animate-pulse" />}>
        <TaskDetailAsync params={params} />
      </Suspense>
    </PublicPageShell>
  );
}

async function TaskDetailAsync({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  return <TaskDetailContent taskId={taskId} />;
}
