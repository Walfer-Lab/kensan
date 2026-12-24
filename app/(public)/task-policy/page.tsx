import React from "react";

export const metadata = {
  title: "Compliance rules",
  description: "Mandatory contributor integrity, safety, confidentiality, and anti-fraud standards.",
};

export default function TaskPolicyPage() {
  return (
    <article className="container py-14 lg:py-20">
      <div className="max-w-[68ch] flex flex-col gap-7 font-medium">
        <header className="pb-6 border-b border-[var(--color-rule)] flex flex-col gap-2">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
            Compliance rules
          </h1>
          <p className="text-[length:var(--text-sm)] text-[var(--color-muted)]">
            Last updated December 24, 2026 · Kensan Technologies
          </p>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            1. Zero synthetic, scraped, or manipulated content
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            Every file submitted must be freshly recorded on your own hardware for the active brief.
            Uploading web downloads, stock assets, recycled clips, altered metadata, or AI-generated
            images/audio triggers immediate disqualification and account termination.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            2. Physical safety &amp; lawful access
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            You assume all risk during field activity. Never record while driving, trespass on
            private property, enter restricted government or commercial areas, or violate local
            ordinances.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
            3. Confidentiality &amp; referral abuse
          </h2>
          <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-[1.7]">
            All briefs, client instructions, and prompts inside the workspace are strictly
            confidential. Self-referrals, coordinated Sybil signups, or bonus manipulation forfeit
            all referral balances without notice.
          </p>
        </section>
      </div>
    </article>
  );
}
