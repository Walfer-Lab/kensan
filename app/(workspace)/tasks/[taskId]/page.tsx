import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Alert02Icon,
  ArrowLeft01Icon,
  CheckmarkSquare02Icon,
  Clock01Icon,
  Layers01Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import { queryPublicTaskById } from "@/lib/data/tasks";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ApplyButton } from "@/components/tasks/apply-button";
import { Badge } from "@/components/ui/badge";
import { AppIcon } from "@/components/ui/icon";
import { PageLoader } from "@/components/ui/loader";
import { formatDateIN, formatDuration, formatINR, formatUSD } from "@/lib/format";

function isTaskDeadlineExpired(deadline: string | null): boolean {
  if (!deadline) return false;
  return new Date(deadline).getTime() <= Date.now();
}

async function TaskDetailContent({ taskId }: { taskId: string }) {
  const [{ task }, ctx] = await Promise.all([
    queryPublicTaskById(taskId),
    getRequiredWorkspaceContext(`/tasks/${taskId}`),
  ]);

  if (!task) {
    notFound();
  }

  let existingApplication: { id: string; status: string } | null = null;
  const supabase = await createServerSupabase();
  const reader = createAdminSupabase() ?? supabase;
  if (reader) {
    const { data: app } = await reader
      .from("task_applications")
      .select("id, status")
      .eq("task_id", task.id)
      .eq("user_id", ctx.userId)
      .maybeSingle();
    existingApplication = app ?? null;
  }

  const isExpired = isTaskDeadlineExpired(task.deadline);
  const fields = task.submission_schema?.fields ?? [];

  return (
    <div className="py-2 font-medium">
      <div className="mb-6">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline"
        >
          <AppIcon icon={ArrowLeft01Icon} size={16} />
          <span>Back to tasks</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">{task.category?.name || "General"}</Badge>
              <Badge variant="neutral" className="capitalize">
                {task.difficulty}
              </Badge>
              {task.is_starter_task ? <Badge variant="accent">Starter</Badge> : null}
            </div>
            <h1 className="font-display font-semibold text-[length:var(--text-2xl)] text-[var(--color-ink)]">
              {task.title}
            </h1>
            <p className="lead text-[var(--color-ink-2)]">{task.description}</p>
          </div>

          <div className="border-y border-[var(--color-rule)] py-6 flex flex-col gap-3">
            <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
              Instructions
            </h2>
            <div className="text-[length:var(--text-md)] text-[var(--color-ink-2)] whitespace-pre-line leading-relaxed max-w-[65ch]">
              {task.instructions}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-5 flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                <AppIcon icon={SmartPhone01Icon} size={18} className="text-[var(--color-accent)]" />
                <h3>Required equipment</h3>
              </div>
              <ul className="list-disc pl-5 text-[length:var(--text-sm)] text-[var(--color-ink-2)] flex flex-col gap-1.5 m-0">
                {task.required_equipment.map((eq) => (
                  <li key={eq}>{eq}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-5 flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 font-semibold text-[var(--color-ink)]">
                <AppIcon icon={CheckmarkSquare02Icon} size={18} className="text-[var(--color-accent)]" />
                <h3>Required deliverables</h3>
              </div>
              <ul className="list-disc pl-5 text-[length:var(--text-sm)] text-[var(--color-ink-2)] flex flex-col gap-1.5 m-0">
                {task.expected_deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-5 flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 font-semibold text-[var(--color-ink)]">
              <AppIcon icon={Layers01Icon} size={18} className="text-[var(--color-accent)]" />
              <h3>Submission fields ({fields.length})</h3>
            </div>
            <ul className="divide-y divide-[var(--color-rule)] list-none p-0 m-0 text-[length:var(--text-sm)]">
              {fields.map((f) => (
                <li key={f.id} className="py-3 flex items-center justify-between gap-4">
                  <span className="text-[var(--color-ink)] font-semibold">{f.label}</span>
                  <span className="text-[var(--color-muted)] text-[length:var(--text-xs)]">
                    {f.required ? "Required" : "Optional"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {task.warnings.length > 0 ? (
            <div className="p-5 rounded-[var(--radius-card)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 text-[var(--color-error)] font-semibold text-[length:var(--text-sm)]">
                <AppIcon icon={Alert02Icon} size={18} />
                <span>Acceptance &amp; rejection conditions</span>
              </div>
              <ul className="list-disc pl-5 text-[length:var(--text-sm)] text-[var(--color-ink-2)] flex flex-col gap-1 m-0">
                {task.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 flex flex-col gap-5">
            <div className="pb-4 border-b border-[var(--color-rule)]">
              <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">Milestone reward</p>
              <p className="fig text-[length:var(--text-2xl)] font-display font-semibold text-[var(--color-ink)] mt-1">
                {formatINR(task.reward_inr_snapshot)}
              </p>
              {task.reward_currency === "USD" && task.usd_inr_rate ? (
                <p className="fig text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
                  {formatUSD(task.reward_amount)} USD (₹{task.usd_inr_rate}/USD)
                </p>
              ) : null}
            </div>

            <dl className="flex flex-col gap-3 text-[length:var(--text-sm)] m-0">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--color-muted)] inline-flex items-center gap-1.5">
                  <AppIcon icon={Clock01Icon} size={16} />
                  <span className="leading-snug">Estimated time</span>
                </dt>
                <dd className="font-semibold text-[var(--color-ink)]">
                  {formatDuration(task.estimated_time_minutes)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--color-muted)]">Available slots</dt>
                <dd className="fig font-semibold text-[var(--color-ink)]">
                  {task.available_slots} / {task.total_slots}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--color-muted)]">Deadline</dt>
                <dd className="font-semibold text-[var(--color-ink)]">
                  {formatDateIN(task.deadline)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--color-muted)]">Eligibility</dt>
                <dd className="font-semibold text-[var(--color-ink)]">18+</dd>
              </div>
            </dl>

            <div className="pt-2">
              <ApplyButton
                taskId={task.id}
                isAuthenticated
                onboardingCompleted={Boolean(ctx.profile.onboarding_completed)}
                existingApplication={existingApplication}
                availableSlots={task.available_slots}
                isExpired={isExpired}
              />
            </div>

            <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] leading-relaxed">
              {task.requires_platform_fee
                ? "Requires completed starter submission and verified account standing."
                : "Eligible for starter access upon profile setup."}
            </p>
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
    <Suspense fallback={<PageLoader label="Loading brief..." />}>
      <TaskDetailAsync params={params} />
    </Suspense>
  );
}

async function TaskDetailAsync({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  return <TaskDetailContent taskId={taskId} />;
}
