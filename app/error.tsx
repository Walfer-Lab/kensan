"use client";

import React from "react";
import Link from "next/link";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-dvh bg-[var(--color-paper)] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-7 flex flex-col gap-4 text-center items-center">
        <div className="h-11 w-11 rounded-full bg-[var(--color-error-soft)] border border-[var(--color-error)]/25 inline-flex items-center justify-center text-[var(--color-error)]">
          <AppIcon icon={Alert02Icon} size={22} />
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
            Something went wrong
          </h1>
          <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)]">
            We couldn&apos;t load this screen right now. Please try again or go back home.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className="btn-secondary">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
