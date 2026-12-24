import React from "react";

export const metadata = {
  title: "Settlement policy",
  description: "Compensation vesting, tax obligations, verification rules, and payout reversals.",
};

export default function PaymentPolicyPage() {
  return (
    <article className="container py-14 lg:py-20">
      <div className="max-w-[68ch] flex flex-col gap-7 font-medium">
        <header className="pb-6 border-b border-[var(--color-rule)] flex flex-col gap-2">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
            Settlement policy
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-muted)]">
            Last updated December 24, 2026 · Kensan Technologies
          </p>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            1. Milestone approval condition
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Displayed engagement amounts apply strictly upon formal written acceptance by quality
            reviewers confirming complete adherence to specifications. Submitting a draft or
            incomplete batch does not create any payment entitlement.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            2. Account verification &amp; gateway charges
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Identity and account verification may require completing an introductory engagement and
            passing a one-time verification fee processed via third-party payment gateways.
            Verification fees are non-refundable once verification initiates, and initiating payment
            disputes or chargebacks triggers automatic account suspension.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            3. Taxes, routing errors &amp; clawback rights
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Contributors bear sole responsibility for reporting and remitting applicable income or
            routing entries or bank errors. Where post-approval audit identifies synthetic media,
            fraud, or policy violations, Kensan retains full offset and clawback rights against
            pending or settled balances.
          </p>
        </section>
      </div>
    </article>
  );
}
