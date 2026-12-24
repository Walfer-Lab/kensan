"use client";

import React, { useState } from "react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { ErrorBanner } from "@/components/ui/error-banner";

export function CashfreePanel({ paid }: { paid: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionInfo, setSessionInfo] = useState<string | null>(null);

  if (paid) {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] p-6">
        <div className="inline-flex items-center gap-2 text-[var(--color-success)]">
          <AppIcon icon={CheckmarkCircle02Icon} size={18} />
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            Account verified
          </h2>
        </div>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1.5">
          Your account is verified and you can apply to all open tasks.
        </p>
      </div>
    );
  }

  async function startCheckout() {
    setError(null);
    setSessionInfo(null);
    setLoading(true);
    try {
      const res = await fetch("/api/payment/cashfree", { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Payment checkout isn't available right now.");
        return;
      }
      setSessionInfo(`Payment order ${json.orderId} ready (${json.env}).`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 flex flex-col gap-4">
      <div>
        <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
          Account verification
        </h2>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1.5 leading-relaxed">
          Complete one-time identity verification after your starter engagement to access ongoing
          specialist tiers.
        </p>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {sessionInfo ? (
        <div
          role="status"
          className="rounded-[var(--radius-input)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] px-4 py-3 flex items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-success)]"
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={17} />
          <span>{sessionInfo}</span>
        </div>
      ) : null}

      <div>
        <Button onClick={startCheckout} loading={loading}>
          {loading ? "Starting checkout..." : "Verify account"}
        </Button>
      </div>
    </div>
  );
}
