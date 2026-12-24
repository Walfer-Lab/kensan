import React, { Suspense } from "react";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { BankDetailsForm } from "@/components/workspace/bank-details-form";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Bank details",
};

async function PaymentInfoBody() {
  const { profile } = await getRequiredWorkspaceContext("/payment-info");

  return (
    <div className="max-w-2xl flex flex-col gap-7 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Bank details
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Manage your verified domestic bank account for direct task payouts.
        </p>
      </div>

      <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] text-[length:var(--text-sm)] m-0">
        <div className="py-4 flex justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Account holder</dt>
          <dd className="font-semibold text-[var(--color-ink)]">
            {profile.bank_holder_name || "Not saved yet"}
          </dd>
        </div>
        <div className="py-4 flex justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Account number</dt>
          <dd className="fig font-semibold text-[var(--color-ink)]">
            {profile.bank_account_last4 || "Not saved yet"}
          </dd>
        </div>
        <div className="py-4 flex justify-between gap-4">
          <dt className="text-[var(--color-muted)]">IFSC code</dt>
          <dd className="fig font-semibold text-[var(--color-ink)]">
            {profile.bank_ifsc || "Not saved yet"}
          </dd>
        </div>
      </dl>

      <BankDetailsForm initialHolderName={profile.bank_holder_name ?? profile.full_name ?? ""} />
    </div>
  );
}

export default function PaymentInfoPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading bank details..." />}>
      <PaymentInfoBody />
    </Suspense>
  );
}
