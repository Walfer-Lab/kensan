import React from "react";
import Link from "next/link";
import Image from "next/image";

export const metadata = {
  title: "About",
  description: "Kensan Technologies builds verified real-world multimodal human data programs.",
};

export default function AboutPage() {
  return (
    <>
      <section className="py-16 lg:py-20 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
              Built for real-world data integrity.
            </h1>
            <p className="lead text-[var(--color-ink-2)]">
              Kensan operates verified field collection and domain evaluation workflows with clear
              acceptance standards and direct settlement.
            </p>
          </div>
          <div className="lg:col-span-6">
            <figure className="editorial-frame aspect-[3/2] w-full">
              <Image
                src="/images/editorial/work-studio.jpg"
                alt="Specialists collaborating in a bright architectural workspace"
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
              Operating principles
            </h2>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-8">
            <div className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              <div className="py-5 flex flex-col gap-1.5">
                <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                  Explicit specifications
                </h3>
                <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-relaxed">
                  Every brief specifies format requirements, time estimates, and fixed milestone
                  compensation prior to reservation.
                </p>
              </div>
              <div className="py-5 flex flex-col gap-1.5">
                <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                  Deterministic inspection
                </h3>
                <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-relaxed">
                  Submissions are reviewed strictly against published technical acceptance criteria
                  with actionable revision feedback.
                </p>
              </div>
              <div className="py-5 flex flex-col gap-1.5">
                <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                  Direct payout settlement
                </h3>
                <p className="text-[length:var(--text-md)] text-[var(--color-ink-2)] leading-relaxed">
                  Approved balances transfer directly to verified domestic bank accounts without
                  hidden intermediary fees.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="btn-primary">
                Enter workspace
              </Link>
              <Link href="/contact" className="btn-secondary">
                Contact support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
