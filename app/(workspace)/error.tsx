"use client";

import React from "react";
import Link from "next/link";
import { ErrorBanner } from "@/components/ui/error-banner";

export default function WorkspaceError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl py-8 flex flex-col gap-4">
      <ErrorBanner
        title="Unable to load this section"
        message="Something interrupted loading this workspace screen. Try reloading or return to Dashboard."
        onRetry={reset}
      />
      <div>
        <Link href="/dashboard" className="btn-secondary">
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}
