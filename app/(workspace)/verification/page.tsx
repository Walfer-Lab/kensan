import React, { Suspense } from "react";
import Link from "next/link";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Account status",
};

async function VerificationBody() {
  const { profile } = await getRequiredWorkspaceContext("/verification");

  return (
    <div className="max-w-2xl flex flex-col gap-6 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Account status
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Profile setup, starter engagement, and verification status.
        </p>
      </div>

      <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] list-none p-0 m-0 text-[length:var(--text-sm)]">
        <li className="py-4 flex items-center justify-between gap-4">
          <span className="font-semibold text-[var(--color-ink)]">Profile &amp; bank details</span>
          <Badge variant={profile.onboarding_completed ? "success" : "neutral"}>
            {profile.onboarding_completed ? "Completed" : "Pending"}
          </Badge>
        </li>
        <li className="py-4 flex items-center justify-between gap-4">
          <span className="font-semibold text-[var(--color-ink)]">Starter engagement submitted</span>
          <Badge variant={profile.first_task_submitted_at ? "success" : "neutral"}>
            {profile.first_task_submitted_at ? "Submitted" : "Not started"}
          </Badge>
        </li>
        <li className="py-4 flex items-center justify-between gap-4">
          <span className="font-semibold text-[var(--color-ink)]">Ongoing program access</span>
          <Badge variant={profile.platform_fee_paid ? "success" : "neutral"}>
            {profile.platform_fee_paid ? "Verified" : "Starter"}
          </Badge>
        </li>
      </ul>

      {!profile.onboarding_completed ? (
        <Link href="/onboarding" className="btn-primary w-fit">
          Complete setup
        </Link>
      ) : !profile.platform_fee_paid && profile.first_task_submitted_at ? (
        <Link href="/platform-fee" className="btn-primary w-fit">
          Complete verification
        </Link>
      ) : null}
    </div>
  );
}

export default function VerificationPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading status..." />}>
      <VerificationBody />
    </Suspense>
  );
}
