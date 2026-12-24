import React from "react";
import Link from "next/link";
import { ContactForm } from "@/components/public/contact-form";

export const metadata = {
  title: "Support",
  description: "Contact the Kensan team for workspace, verification, or partnership support.",
};

export default function ContactPage() {
  return (
    <>
      <section className="py-16 lg:py-20 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
            Support &amp; operations
          </h1>
          <p className="lead text-[var(--color-ink-2)] mt-2">
            Reach our contributor operations and partnership team directly below.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-[var(--color-paper)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
                Support desk
              </h2>
              <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] leading-relaxed">
                Include your registered account email so our review team can locate your record
                promptly.
              </p>
            </div>

            <dl className="divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)] text-[length:var(--text-sm)] m-0">
              <div className="py-4 flex justify-between gap-4">
                <dt className="text-[var(--color-muted)]">Operations email</dt>
                <dd className="font-semibold text-[var(--color-ink)]">support@kensan.tech</dd>
              </div>
              <div className="py-4 flex justify-between gap-4">
                <dt className="text-[var(--color-muted)]">Governance</dt>
                <dd>
                  <Link href="/payment-policy" className="underline text-[var(--color-ink)]">
                    Settlement policy
                  </Link>
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
