import React from "react";
import Link from "next/link";
import Image from "next/image";

export const metadata = {
  title: "How it works",
  description: "Contributor onboarding, brief selection, quality review, and milestone settlement on Kensan.",
};

const STEPS = [
  {
    num: "01",
    title: "Passwordless workspace access",
    detail:
      "Authenticate through a one-time email verification code. Partner invitation codes register automatically upon initial account creation.",
  },
  {
    num: "02",
    title: "Identity and bank verification",
    detail:
      "Provide your real name, mobile number, current address, and domestic bank account before reserving data tasks.",
  },
  {
    num: "03",
    title: "Structured brief execution",
    detail:
      "Review scope specifications, capture standards, and milestone rates inside your workspace before submitting deliverables.",
  },
  {
    num: "04",
    title: "Quality review & direct settlement",
    detail:
      "Approved submissions credit directly to your verified workspace balance for bank transfer settlement.",
  },
];

const ARCHITECTURE_POINTS = [
  {
    label: "Compensation visibility",
    value: "Published upfront prior to booking",
  },
  {
    label: "Settlement rails",
    value: "Direct domestic bank transfer",
  },
  {
    label: "Entry access",
    value: "Starter programs open upon completed onboarding",
  },
  {
    label: "Partner referral rate",
    value: "10% commission on approved referral work",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="py-16 lg:py-20 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
              Operational workflow
            </h1>
            <p className="lead text-[var(--color-ink-2)]">
              From contributor verification and brief selection to milestone approval and settlement.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/login" className="btn-primary">
                Enter workspace
              </Link>
              <Link href="/contact" className="btn-secondary">
                Contact operations
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="editorial-frame aspect-[16/10] w-full">
              <Image
                src="/images/editorial/arch-future.jpg"
                alt="Illuminated contemporary architectural glass building at dusk"
                fill
                priority
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[var(--color-paper)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display font-semibold text-[length:var(--text-section)] text-[var(--color-ink)]">
              Execution sequence
            </h2>
          </div>

          <div className="lg:col-span-8">
            <ol className="list-none m-0 p-0 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {STEPS.map((step) => (
                <li
                  key={step.num}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline"
                >
                  <span className="sm:col-span-2 fig text-[length:var(--text-sm)] font-semibold text-[var(--color-accent)]">
                    {step.num}
                  </span>
                  <div className="sm:col-span-10 flex flex-col gap-1.5">
                    <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                      {step.title}
                    </h3>
                    <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display font-semibold text-[length:var(--text-title)] text-[var(--color-ink)]">
              Program standards
            </h2>
          </div>
          <dl className="lg:col-span-8 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] m-0">
            {ARCHITECTURE_POINTS.map((row) => (
              <div
                key={row.label}
                className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-[length:var(--text-sm)]"
              >
                <dt className="font-semibold text-[var(--color-ink)]">{row.label}</dt>
                <dd className="text-[var(--color-ink-2)] sm:text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
