import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { formatDateIN, statusLabel } from "@/lib/format";
import { Badge, getStatusBadgeVariant } from "@/components/ui/badge";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Review console",
};

async function AdminBody() {
  const { profile } = await getRequiredWorkspaceContext("/admin");
  if (profile.role !== "admin" && profile.role !== "reviewer") {
    redirect("/dashboard");
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return (
      <div className="py-8 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
        Review queue unavailable right now.
      </div>
    );
  }

  const { data: recentApps } = await admin
    .from("task_applications")
    .select("id, status, created_at, task:tasks(title)")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="flex flex-col gap-6 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Review console
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Recent engagement submissions queued for review.
        </p>
      </div>

      {!recentApps || recentApps.length === 0 ? (
        <div className="py-8 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
          No submissions pending inspection.
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
          {recentApps.map((app) => {
            const title =
              Array.isArray(app.task)
                ? (app.task[0] as { title?: string } | undefined)?.title
                : (app.task as { title?: string } | null)?.title;
            return (
              <div
                key={app.id}
                className="py-4 flex items-center justify-between gap-4 text-[length:var(--text-sm)]"
              >
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{title || "Engagement"}</p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                    {formatDateIN(app.created_at)}
                  </p>
                </div>
                <Badge variant={getStatusBadgeVariant(app.status)}>
                  {statusLabel(app.status)}
                </Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading console..." />}>
      <AdminBody />
    </Suspense>
  );
}
