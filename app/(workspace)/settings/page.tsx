import React, { Suspense } from "react";
import Link from "next/link";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Account settings",
};

async function SettingsBody() {
  const { profile } = await getRequiredWorkspaceContext("/settings");

  return (
    <div className="max-w-2xl flex flex-col gap-6 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Account settings
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Sign-in method and referral code details.
        </p>
      </div>

      <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] text-[length:var(--text-sm)] m-0">
        <div className="py-4 flex justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Sign-in method</dt>
          <dd className="font-semibold text-[var(--color-ink)]">One-time email code</dd>
        </div>
        <div className="py-4 flex justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Partner referral code</dt>
          <dd className="fig font-semibold text-[var(--color-ink)]">{profile.referral_code}</dd>
        </div>
        <div className="py-4 flex justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Invited by</dt>
          <dd className="fig font-semibold text-[var(--color-ink)]">
            {profile.referred_by || "None"}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link href="/profile" className="btn-secondary">
          Edit profile
        </Link>
        <Link href="/contact" className="btn-secondary">
          Contact support
        </Link>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading settings..." />}>
      <SettingsBody />
    </Suspense>
  );
}
