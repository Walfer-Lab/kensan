import React from "react";
import Image from "next/image";
import { OtpAuthCard } from "@/components/auth/otp-auth-card";

export const metadata = {
  title: "Sign in",
  description: "Sign in or create your Kensan account with your email.",
};

export default function LoginPage() {
  return (
    <section className="min-h-[calc(100dvh-64px)] grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-6 photo-grain relative bg-[var(--color-obsidian)] text-[var(--color-obsidian-ink)] p-8 sm:p-12 lg:p-14 flex flex-col justify-between overflow-hidden min-h-[280px]">
        <Image
          src="/images/editorial/work-interior.jpg"
          alt="Minimalist architectural interior stairwell"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(155deg, color-mix(in oklab, var(--color-obsidian) 93%, transparent) 0%, color-mix(in oklab, var(--color-obsidian) 68%, transparent) 100%)",
          }}
        />

        <div className="relative z-10 flex flex-col gap-3 max-w-md my-auto py-6">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-obsidian-ink)]">
            Access your Kensan workspace.
          </h1>
          <p className="lead text-[var(--color-obsidian-muted)]">
            Share real-world data tasks to train AI models and receive verified payouts directly to
            your bank account.
          </p>
        </div>

        <dl className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[var(--color-obsidian-ink)]/18 text-[length:var(--text-sm)] font-medium m-0">
          <div>
            <dt className="text-[var(--color-obsidian-muted)]">Authentication</dt>
            <dd className="text-[var(--color-obsidian-ink)] mt-0.5">Email verification code</dd>
          </div>
          <div>
            <dt className="text-[var(--color-obsidian-muted)]">Settlement</dt>
            <dd className="text-[var(--color-obsidian-ink)] mt-0.5">Direct bank transfer</dd>
          </div>
        </dl>
      </div>

      <div className="lg:col-span-6 bg-[var(--color-paper)] flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <OtpAuthCard />
      </div>
    </section>
  );
}
