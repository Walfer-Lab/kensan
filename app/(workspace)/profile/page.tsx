import React, { Suspense } from "react";
import Link from "next/link";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { ProfileForm } from "@/components/workspace/profile-form";
import { Badge } from "@/components/ui/badge";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Settings",
};

async function ProfileBody() {
  const { profile } = await getRequiredWorkspaceContext("/profile");

  return (
    <div className="max-w-2xl flex flex-col gap-7 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)] flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
            Settings
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
            Signed in as {profile.email}
          </p>
        </div>
        <Badge variant={profile.platform_fee_paid ? "success" : "neutral"}>
          {profile.platform_fee_paid ? "Verified" : "Starter"}
        </Badge>
      </div>

      <ProfileForm
        initialFullName={profile.full_name ?? ""}
        initialPhone={profile.phone ?? ""}
        initialCountry={profile.country ?? "India"}
        initialState={profile.state ?? ""}
        initialAddressLine={profile.address_line ?? ""}
        initialCity={profile.city ?? ""}
        initialPostalCode={profile.postal_code ?? ""}
      />

      <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 flex flex-col gap-4">
        <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
          Account details
        </h2>
        <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] text-[length:var(--text-sm)] m-0">
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Referral code</dt>
            <dd className="fig font-semibold text-[var(--color-ink)]">{profile.referral_code}</dd>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Invited by</dt>
            <dd className="fig font-semibold text-[var(--color-ink)]">
              {profile.referred_by || "None"}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/payment-info" className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)]">
            Bank details
          </Link>
          <Link href="/verification" className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)]">
            Account status
          </Link>
          <Link href="/contact" className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)]">
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageLoader label="Loading settings..." />}>
      <ProfileBody />
    </Suspense>
  );
}
