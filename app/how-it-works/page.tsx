import React from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/layout/public-page-shell";

export const metadata = {
  title: "How it works",
  description: "From email OTP verification to mobile task capture, review, and bank payout on Kensan.",
};

const STEPS = [
  {
    title: "1. Sign in with email OTP",
    detail: "Enter your email and confirm a 6-digit verification code. No passwords needed.",
  },
  {
    title: "2. Complete identity and bank onboarding",
    detail: "Submit legal identity and bank details once. Account numbers are encrypted server-side and masked everywhere.",
  },
  {
    title: "3. Capture and upload on mobile",
    detail: "Apply to an open task, upload photos, audio, or video directly from your phone, or save drafts anytime.",
  },
  {
    title: "4. Quality review and payout",
    detail: "Approved submissions credit your immutable wallet ledger and settle directly to your bank account.",
  },
];

export default function HowItWorksPage() {
  return (
    <PublicPageShell>
      <section className="py-14 lg:py-20 border-b border-rule desk-surface">
        <div className="container max-w-3xl flex flex-col gap-4">
          <h1 className="text-ink">Mobile capture to verified payout.</h1>
          <p className="lead font-medium text-ink-2">
            Four clear steps from registration to bank settlement.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="container max-w-3xl flex flex-col gap-8">
          <ol className="divide-y divide-rule border-y border-rule list-none p-0 m-0">
            {STEPS.map((step) => (
              <li key={step.title} className="py-5 flex flex-col gap-1">
                <h2 className="text-[var(--text-title)] text-ink">{step.title}</h2>
                <p className="text-[var(--text-sm)] font-medium text-muted">{step.detail}</p>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="btn-ink min-h-11 px-5 inline-flex items-center justify-center text-[var(--text-sm)] font-semibold no-underline"
            >
              Continue with email
            </Link>
            <Link
              href="/tasks"
              className="btn-card min-h-11 px-5 inline-flex items-center justify-center text-[var(--text-sm)] font-medium no-underline"
            >
              Explore tasks
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
