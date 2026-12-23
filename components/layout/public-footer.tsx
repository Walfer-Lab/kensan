import React from "react";
import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-rule bg-paper-2 mt-auto">
      <div className="container py-12 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 flex flex-col gap-2">
            <Link href="/" className="text-[var(--text-xl)] font-semibold text-ink no-underline w-fit">
              Kensan
            </Link>
            <p className="text-[var(--text-sm)] font-medium text-ink-2 max-w-[38ch]">
              Everyday actions. Real opportunities. Verified tasks and direct bank payouts.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-[var(--text-sm)] font-medium">
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-ink">Platform</p>
              <Link href="/tasks" className="text-muted hover:text-ink no-underline">Explore tasks</Link>
              <Link href="/how-it-works" className="text-muted hover:text-ink no-underline">How it works</Link>
              <Link href="/referral-program" className="text-muted hover:text-ink no-underline">Referrals</Link>
              <Link href="/about" className="text-muted hover:text-ink no-underline">About</Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-semibold text-ink">Account</p>
              <Link href="/login" className="text-muted hover:text-ink no-underline">Sign in / Register</Link>
              <Link href="/contact" className="text-muted hover:text-ink no-underline">Contact support</Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-semibold text-ink">Legal</p>
              <Link href="/terms" className="text-muted hover:text-ink no-underline">Terms of service</Link>
              <Link href="/privacy" className="text-muted hover:text-ink no-underline">Privacy policy</Link>
              <Link href="/payment-policy" className="text-muted hover:text-ink no-underline">Payment policy</Link>
              <Link href="/task-policy" className="text-muted hover:text-ink no-underline">Participation policy</Link>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[var(--text-xs)] font-medium text-muted">
          <p>
            Kensan
          </p>
          <p className="shrink-0">Cashfree payouts &amp; verification</p>
        </div>
      </div>
    </footer>
  );
}
