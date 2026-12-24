import React from "react";

export const metadata = {
  title: "Privacy notice",
  description:
    "Data collection, security safeguards, retention, and contributor privacy obligations on Kensan.",
};

export default function PrivacyPage() {
  return (
    <article className="container py-14 lg:py-20">
      <div className="max-w-[68ch] flex flex-col gap-7 font-medium">
        <header className="pb-6 border-b border-[var(--color-rule)] flex flex-col gap-2">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
            Privacy notice
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-muted)]">
            Last updated December 24, 2026 · Kensan Technologies
          </p>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            1. Information collected &amp; operational basis
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            We collect identity information (legal name, email, phone number, city, state), payout
            routing details, submitted files, and security audit logs strictly to administer your
            contractor account, prevent fraud, verify task eligibility, process statutory filings,
            and settle approved payouts.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            2. Security controls &amp; no absolute guarantee
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Sensitive bank account numbers are masked across user interfaces and protected in
            transit and storage. While Kensan applies industry-standard technical safeguards, no
            electronic transmission or network system can be warranted as risk-free. You remain
            responsible for securing access to your email inbox and devices.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            3. Environmental &amp; third-party privacy duties
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Contributors are strictly prohibited from submitting identifiable portraits of minors,
            private financial or medical documents, license plates, or restricted interior areas
            without explicit documented consent. Violations lead to immediate removal and legal
            indemnity responsibility.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            4. Retention, approved datasets &amp; statutory compliance
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Financial transaction records, fraud logs, and audit trails are retained as required by
            tax, banking, and anti-money-laundering obligations. Approved submissions become part of
            licensed commercial datasets and cannot be retracted once accepted and compensated.
          </p>
        </section>
      </div>
    </article>
  );
}
