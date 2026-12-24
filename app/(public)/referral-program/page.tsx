import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Partner referrals",
  description: "Earn 10% referral commission on approved milestone work completed by invited contributors.",
};

const RULES = [
  "Referrals must register directly using your personal invitation link at initial signup.",
  "Attribution locks upon account creation and applies exclusively to genuine new participants.",
  "Referral commissions calculate solely on approved engagement payouts, never pending or disputed items.",
  "Duplicate accounts, self-referrals, or coordinated manipulation result in immediate forfeiture and closure.",
];

export default function ReferralProgramPage() {
  return (
    <>
      <section className="py-16 lg:py-20 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
              Invite qualified contributors. Earn 10% on approved work.
            </h1>
            <p className="lead text-[var(--color-ink-2)]">
              Contributors who introduce verified specialists to Kensan receive an ongoing 10%
              commission on approved milestone settlements.
            </p>
          </div>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Link href="/login" className="btn-primary">
              Access referral link
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[var(--color-paper)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <h2 className="font-display font-semibold text-[length:var(--text-section)] text-[var(--color-ink)]">
              Program structure
            </h2>
            <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-relaxed">
              Commissions accrue automatically in your workspace balance whenever an invited
              contributor passes quality review and receives milestone approval.
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-6">
            <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
              Qualification &amp; compliance terms
            </h3>
            <ul className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] list-none p-0 m-0 text-[length:var(--text-md)] text-[var(--color-ink-2)]">
              {RULES.map((rule) => (
                <li key={rule} className="py-4 leading-relaxed">
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
