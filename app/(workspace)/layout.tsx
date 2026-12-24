import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { buildSafeProfile, getUserContext } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";
import { KensanMark } from "@/components/brand/kensan-mark";
import { PageLoader } from "@/components/ui/loader";

async function WorkspaceLayoutInner({ children }: { children: React.ReactNode }) {
  const ctx = await getUserContext();
  if (!ctx.userId || !ctx.email) {
    redirect("/login?next=/dashboard");
  }

  const profile = buildSafeProfile(ctx.userId, ctx.email, ctx.profile);
  return (
    <AppShell profile={profile} unreadNotifications={ctx.unreadNotifications}>
      {children}
    </AppShell>
  );
}

function WorkspaceSidebarSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-[var(--color-paper)] font-medium">
      <aside className="hidden lg:block w-60 shrink-0 border-r border-[var(--color-rule)] bg-[var(--color-paper-2)] lg:h-dvh py-5 px-3">
        <div className="px-2">
          <KensanMark tone="dark" size="sm" />
        </div>
      </aside>
      <main id="main-content" className="flex-1 min-w-0 lg:h-dvh lg:overflow-y-auto">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}

export default function WorkspaceGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <WorkspaceSidebarSkeleton>
          <PageLoader label="Loading workspace..." />
        </WorkspaceSidebarSkeleton>
      }
    >
      <WorkspaceLayoutInner>{children}</WorkspaceLayoutInner>
    </Suspense>
  );
}
