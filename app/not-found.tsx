import React from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/layout/public-page-shell";

export default function NotFound() {
  return (
    <PublicPageShell>
      <section className="py-24 lg:py-32">
        <div className="container max-w-2xl flex flex-col gap-5">
          <h1 className="font-display font-semibold text-[length:var(--text-display-s)] text-[var(--color-ink)]">
            Page not found
          </h1>
          <p className="lead text-[var(--color-ink-2)]">
            The requested route is unavailable or has moved. Return home or open your workspace.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/" className="btn-primary">
              Return home
            </Link>
            <Link href="/dashboard" className="btn-secondary">
              Open workspace
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
