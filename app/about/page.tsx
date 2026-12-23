import React from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/layout/public-page-shell";

export const metadata = {
  title: "About Kensan",
  description: "Kensan connects organizations with contributors completing verified mobile tasks.",
};

export default function AboutPage() {
  return (
    <PublicPageShell>
      <section className="py-14 lg:py-20 border-b border-rule desk-surface">
        <div className="container max-w-3xl flex flex-col gap-4">
          <h1 className="text-ink">Real-world tasks, verified and settled.</h1>
          <p className="lead font-medium text-ink-2">
            Kensan connects research teams and organizations with contributors capturing authentic mobile photo, audio, and video observations.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="container max-w-3xl flex flex-col gap-8 text-[var(--text-md)] font-medium text-ink-2">
          <div className="divide-y divide-rule border-y border-rule">
            <div className="py-5 flex flex-col gap-1.5">
              <h2 className="text-[var(--text-title)] text-ink">Grounded evidence</h2>
              <p className="text-[var(--text-sm)] text-muted">
                Every assignment lists exact deliverables, time estimates, and locked payout amounts before you apply.
              </p>
            </div>
            <div className="py-5 flex flex-col gap-1.5">
              <h2 className="text-[var(--text-title)] text-ink">No income guarantees</h2>
              <p className="text-[var(--text-sm)] text-muted">
                Specialist assignments can reach up to $10,000 in maximum listed value, but payouts depend strictly on availability, eligibility, and approval.
              </p>
            </div>
          </div>

          <div>
            <Link
              href="/tasks"
              className="btn-ink min-h-11 px-5 inline-flex items-center justify-center text-[var(--text-sm)] font-semibold no-underline"
            >
              Explore open tasks
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
