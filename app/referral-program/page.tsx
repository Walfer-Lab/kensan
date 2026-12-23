import React from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/layout/public-page-shell";

export const metadata = {
  title: "Referral program",
  description: "Earn 10% commission on eligible approved task rewards earned by users you invite to Kensan.",
};

export default function ReferralProgramPage() {
  return (
    <PublicPageShell>
      <section className="py-14 lg:py-20 border-b border-rule desk-surface">
        <div className="container max-w-3xl flex flex-col gap-4">
          <h1 className="text-ink">Earn 10% on approved referrals.</h1>
          <p className="lead font-medium text-ink-2">
            Share your personal link. Earn 10% commission when invited members complete approved tasks.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="container max-w-3xl flex flex-col gap-8">
          <div className="grid grid-cols-3 gap-4 py-5 border-y border-rule">
            <div>
              <p className="text-[var(--text-xs)] font-medium text-muted">Referral earns</p>
              <p className="fig text-[var(--text-xl)] font-semibold text-ink mt-1">₹1,000</p>
            </div>
            <div>
              <p className="text-[var(--text-xs)] font-medium text-muted">Commission</p>
              <p className="fig text-[var(--text-xl)] font-semibold text-ink mt-1">10%</p>
            </div>
            <div>
              <p className="text-[var(--text-xs)] font-medium text-muted">You receive</p>
              <p className="fig text-[var(--text-xl)] font-semibold text-accent-2 mt-1">₹100</p>
            </div>
          </div>

          <ul className="divide-y divide-rule border-b border-rule list-none p-0 m-0 text-[var(--text-sm)] font-medium text-ink-2">
            <li className="py-3">Attribution is captured strictly from the referral link at initial registration and defaults to None if absent.</li>
            <li className="py-3">Once attributed, a user&apos;s referral relationship is permanent and cannot be modified.</li>
            <li className="py-3">Self-referrals, duplicate accounts, and artificial task manipulation result in immediate account termination.</li>
            <li className="py-3">Commissions apply solely to approved task rewards—never to fees, refunds, or unapproved submissions.</li>
          </ul>

          <div>
            <Link
              href="/login"
              className="btn-ink min-h-11 px-5 inline-flex items-center justify-center text-[var(--text-sm)] font-semibold no-underline"
            >
              Get your referral link
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
