import React, { Suspense } from "react";
import Link from "next/link";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { queryUserWorkspace } from "@/lib/data/workspace";
import { SubmissionWorkbench } from "@/components/workspace/submission-workbench";
import { EmptyState } from "@/components/ui/states";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "My tasks",
};

async function MyTasksBody() {
  const { userId } = await getRequiredWorkspaceContext("/my-tasks");
  const { applications } = await queryUserWorkspace(userId);

  return (
    <div className="flex flex-col gap-7 font-medium">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
            My tasks
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
            Save progress, upload deliverables, and follow review status.
          </p>
        </div>
        <Link href="/tasks" className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)] shrink-0">
          Browse tasks
        </Link>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No active engagements"
          description="Select an available engagement inside your dashboard or browse directory to submit work."
          action={
            <Link href="/tasks" className="btn-primary">
              Browse tasks
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {applications.map((app) => (
            <SubmissionWorkbench key={app.id} application={app} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyTasksPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading your tasks..." />}>
      <MyTasksBody />
    </Suspense>
  );
}
