import React, { Suspense } from "react";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { queryUserWorkspace } from "@/lib/data/workspace";
import { WithdrawalForm } from "@/components/workspace/withdrawal-form";
import { Badge, getStatusBadgeVariant } from "@/components/ui/badge";
import { PageLoader } from "@/components/ui/loader";
import { formatDateIN, formatINR, statusLabel } from "@/lib/format";

export const metadata = {
  title: "Payouts",
};

async function WalletBody() {
  const { userId, profile } = await getRequiredWorkspaceContext("/wallet");
  const { transactions } = await queryUserWorkspace(userId);
  const balance = Number(profile.wallet_balance_inr);

  return (
    <div className="flex flex-col gap-7 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Payouts
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          {profile.bank_account_last4 && profile.bank_ifsc
            ? `Payout account: ${profile.bank_account_last4} (${profile.bank_ifsc})`
            : "Add your bank details first so approved payouts can transfer."}
        </p>
      </div>

      <WithdrawalForm availableBalance={balance} />

      <div className="flex flex-col gap-3">
        <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
          Recent payments
        </h2>
        {transactions.length === 0 ? (
          <div className="py-8 border-y border-[var(--color-rule)] text-[length:var(--text-sm)] text-[var(--color-muted)]">
            No payments recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[length:var(--text-sm)]"
              >
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{tx.description}</p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                    {formatDateIN(tx.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={getStatusBadgeVariant(tx.status)}>
                    {statusLabel(tx.status)}
                  </Badge>
                  <span className="fig font-semibold text-[var(--color-ink)]">
                    {formatINR(tx.amount_inr)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WalletPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading payouts..." />}>
      <WalletBody />
    </Suspense>
  );
}
