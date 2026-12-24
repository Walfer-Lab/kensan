import React, { Suspense } from "react";
import Link from "next/link";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { queryUserWorkspace } from "@/lib/data/workspace";
import { MarkReadButton } from "@/components/workspace/mark-read-button";
import { PageLoader } from "@/components/ui/loader";
import { formatDateIN } from "@/lib/format";

export const metadata = {
  title: "Notifications",
};

async function NotificationsBody() {
  const { userId } = await getRequiredWorkspaceContext("/notifications");
  const { notifications } = await queryUserWorkspace(userId);
  const unread = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="flex flex-col gap-7 font-medium">
      <div className="flex items-end justify-between gap-4 pb-5 border-b border-[var(--color-rule)]">
        <div>
          <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
            Notifications
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
            Review decisions, milestone settlements, and account notices.
          </p>
        </div>
        {unread > 0 ? <MarkReadButton /> : null}
      </div>

      {notifications.length === 0 ? (
        <div className="py-10 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
          No notifications right now.
        </div>
      ) : (
        <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] list-none p-0 m-0">
          {notifications.map((n) => (
            <li
              key={n.id}
              className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <p className="font-semibold text-[var(--color-ink)]">{n.title}</p>
                <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)]">{n.body}</p>
                <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                  {formatDateIN(n.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {n.href ? (
                  <Link href={n.href} className="btn-secondary min-h-9 px-3.5 text-[length:var(--text-xs)]">
                    View
                  </Link>
                ) : null}
                {!n.read_at ? <MarkReadButton id={n.id} /> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading notifications..." />}>
      <NotificationsBody />
    </Suspense>
  );
}
