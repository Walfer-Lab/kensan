import React from "react";

export const metadata = {
  title: "Terms of service",
  description:
    "Binding terms governing independent contractor engagement, IP assignment, indemnity, and liability limits on Kensan.",
};

export default function TermsPage() {
  return (
    <article className="container py-14 lg:py-20">
      <div className="max-w-[68ch] flex flex-col gap-7 font-medium">
        <header className="pb-6 border-b border-[var(--color-rule)] flex flex-col gap-2">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
            Terms of service
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-muted)]">
            Last updated December 24, 2026 · Kensan Technologies
          </p>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            1. Independent contractor relationship
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            You access Kensan strictly as an independent contractor and not as an employee, partner,
            fiduciary, agent, or representative of Kensan Technologies or its clients. Nothing in
            these Terms creates an employment contract, statutory employee benefit entitlement,
            exclusivity obligation, or ongoing engagement guarantee.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            2. Eligibility, single-account rule &amp; access control
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Participation requires legal age of majority (18+) and accurate legal and payout
            records. Operating duplicate accounts, sharing credentials, falsifying identity, or
            using automation entitles Kensan to suspend access immediately and permanently forfeit
            unsettled balances.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            3. Intellectual property assignment &amp; non-infringement warranty
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            All right, title, and worldwide perpetual intellectual property interest in approved
            submissions transfers irrevocably to Kensan and its designated licensees upon acceptance,
            including commercial modification, training, evaluation, and redistribution rights
            without additional royalties. You represent and warrant that every file is 100% original,
            recorded lawfully by you, and free of third-party copyright, trademark, privacy, or
            likeness restrictions.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            4. Quality discretion &amp; zero availability guarantees
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Kensan provides the platform &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
            warranty of uninterrupted uptime, project availability, or approval rates. Submission
            review decisions are final. We reserve the right to modify, pause, or cancel
            engagements at any time without liability.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            5. Indemnification &amp; limitation of liability
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            You agree to defend, indemnify, and hold harmless Kensan, its affiliates, officers, and
            clients against any third-party claims, regulatory penalties, damages, or legal fees
            arising from your submissions, unlawful recording, misrepresentation, or breach of these
            Terms. To the fullest extent permitted by law, Kensan shall never be liable for indirect,
            incidental, punitive, or consequential damages, and aggregate total liability is strictly
            capped at approved unpaid amounts owed to you over the preceding 30 days.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            6. Confidentiality, governing law &amp; dispute resolution
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Assignment instructions, review notes, and workspace prompts constitute confidential
            proprietary information and may not be published or shared publicly. These Terms are
            governed by the laws of India, with exclusive jurisdiction vested in competent courts
            and binding arbitration unless prohibited by law.
          </p>
        </section>
      </div>
    </article>
  );
}
