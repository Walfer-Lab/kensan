import React, { Suspense } from "react";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { queryUserWorkspace } from "@/lib/data/workspace";
import { EarningsChart, type EarningsPeriod } from "@/components/hairline/earnings-chart";
import { PageLoader } from "@/components/ui/loader";
import { formatDateIN, formatINR } from "@/lib/format";

export const metadata = {
  title: "Earnings",
};

function buildMonthlyPeriods(
  txs: { type: string; amount_inr: number; status: string; created_at: string }[]
): EarningsPeriod[] {
  const now = new Date();
  const months: { key: string; label: string; title: string; value: number }[] = [];

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    const title = d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    months.push({ key, label, title, value: 0 });
  }

  for (const tx of txs) {
    if (tx.type !== "task_reward" && tx.type !== "referral_commission") continue;
    if (tx.status !== "approved" && tx.status !== "paid") continue;
    const d = new Date(tx.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = months.find((m) => m.key === key);
    if (bucket) bucket.value += Number(tx.amount_inr);
  }

  return [
    { id: "6m", label: "6M", bars: months.slice(-6), comparison: "Last 6 months" },
    { id: "1y", label: "1Y", bars: months, comparison: "Last 12 months" },
  ];
}

async function EarningsBody() {
  const { userId } = await getRequiredWorkspaceContext("/earnings");
  const { transactions } = await queryUserWorkspace(userId);
  const periods = buildMonthlyPeriods(transactions);
  const approvedCredits = transactions.filter(
    (t) =>
      (t.type === "task_reward" || t.type === "referral_commission") &&
      (t.status === "approved" || t.status === "paid")
  );
  const totalEarned = approvedCredits.reduce((sum, t) => sum + Number(t.amount_inr), 0);

  return (
    <div className="flex flex-col gap-7 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Earnings
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Approved milestone compensation and referral commissions.
        </p>
      </div>

      <EarningsChart title="Monthly earnings" periods={periods} defaultValue="6m" />

      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            Payment history
          </h2>
          <span className="fig text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)]">
            Total earned: {formatINR(totalEarned)}
          </span>
        </div>

        {approvedCredits.length === 0 ? (
          <div className="py-8 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
            No earnings yet. Approved engagements appear here immediately.
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {approvedCredits.map((tx) => (
              <div
                key={tx.id}
                className="py-4 flex items-center justify-between gap-4 text-[length:var(--text-sm)]"
              >
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{tx.description}</p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                    {formatDateIN(tx.created_at)}
                  </p>
                </div>
                <span className="fig font-semibold text-[var(--color-success)]">
                  +{formatINR(tx.amount_inr)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EarningsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading earnings..." />}>
      <EarningsBody />
    </Suspense>
  );
}
