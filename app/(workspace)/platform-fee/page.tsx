import React, { Suspense } from "react";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { CashfreePanel } from "@/components/workspace/cashfree-panel";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Verification",
};

async function PlatformFeeBody() {
  const { profile } = await getRequiredWorkspaceContext("/platform-fee");

  return (
    <div className="max-w-2xl flex flex-col gap-6 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Account verification
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Complete identity verification to unlock ongoing specialist engagements.
        </p>
      </div>
      <CashfreePanel paid={profile.platform_fee_paid} />
    </div>
  );
}

export default function PlatformFeePage() {
  return (
    <Suspense fallback={<PageLoader label="Loading verification..." />}>
      <PlatformFeeBody />
    </Suspense>
  );
}
