import React from "react";
import Link from "next/link";
import { KensanMark } from "@/components/brand/kensan-mark";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] mt-auto">
      <div className="container py-12 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 flex flex-col gap-3">
            <Link
              href="/"
              aria-label="Kensan home"
              className="no-underline w-fit inline-flex items-center"
            >
              <KensanMark tone="dark" size="md" />
            </Link>
            <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] max-w-[36ch] leading-relaxed">
              Structured real-world media, voice, and field verification infrastructure.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-[length:var(--text-sm)] font-medium">
            <div className="flex flex-col gap-2">
              <p className="text-[var(--color-ink)] font-semibold">Platform</p>
              <Link
                href="/how-it-works"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                How it works
              </Link>
              <Link
                href="/referral-program"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Partner referrals
              </Link>
              <Link
                href="/about"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                About
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-[var(--color-ink)] font-semibold">Workspace</p>
              <Link
                href="/login"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Sign in
              </Link>
              <Link
                href="/dashboard"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Dashboard
              </Link>
              <Link
                href="/contact"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Support
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-[var(--color-ink)] font-semibold">Governance</p>
              <Link
                href="/terms"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Terms of service
              </Link>
              <Link
                href="/privacy"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Privacy notice
              </Link>
              <Link
                href="/payment-policy"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Settlement policy
              </Link>
              <Link
                href="/task-policy"
                className="text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline whitespace-nowrap"
              >
                Compliance rules
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[length:var(--text-xs)] font-medium text-[var(--color-muted)]">
          <p className="text-[var(--color-ink-2)]">© 2026 Kensan Technologies. All rights reserved.</p>
          <p>Independent contractor verification and milestone settlement platform.</p>
        </div>
      </div>
    </footer>
  );
}
