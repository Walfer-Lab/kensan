import React, { Suspense } from "react";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { queryUserWorkspace } from "@/lib/data/workspace";
import { ReferralShare } from "@/components/referrals/referral-share";
import { PageLoader } from "@/components/ui/loader";
import { getSiteUrl } from "@/lib/env";
import { formatDateIN, formatINR } from "@/lib/format";

export const metadata = {
  title: "Referrals",
};

async function ReferralsBody() {
  const { userId, profile } = await getRequiredWorkspaceContext("/referrals");
  const { referrals } = await queryUserWorkspace(userId);
  const referralUrl = `${getSiteUrl()}/login?ref=${profile.referral_code}`;

  return (
    <div className="flex flex-col gap-7 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Referrals
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Share your partner link to earn 10% on approved work completed by invited contributors.
        </p>
      </div>

      <ReferralShare referralCode={profile.referral_code} referralUrl={referralUrl} />

      <div className="flex flex-col gap-3">
        <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
          Invited contributors ({referrals.length})
        </h2>
        {referrals.length === 0 ? (
          <div className="py-8 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
            No contributors have registered through your link yet.
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {referrals.map((ref) => (
              <div
                key={ref.id}
                className="py-4 flex items-center justify-between gap-4 text-[length:var(--text-sm)]"
              >
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{ref.referred_email_masked}</p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                    Joined {formatDateIN(ref.created_at)}
                  </p>
                </div>
                <span className="fig font-semibold text-[var(--color-ink)]">
                  {formatINR(ref.commission_earned_inr)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReferralsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading referrals..." />}>
      <ReferralsBody />
    </Suspense>
  );
}
