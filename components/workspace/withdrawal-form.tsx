"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { ErrorBanner } from "@/components/ui/error-banner";
import { formatINR } from "@/lib/format";

export function WithdrawalForm({ availableBalance }: { availableBalance: number }) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const amountInr = Number(amount);

    if (!Number.isInteger(amountInr) || amountInr <= 0) {
      setError("Enter a valid payout amount in whole rupees.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountInr }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Unable to start bank transfer right now.");
        return;
      }

      setAmount("");
      setMessage(`Transfer request for ${formatINR(amountInr)} submitted.`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 flex flex-col gap-4"
      noValidate
    >
      <div>
        <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
          Request payout
        </h2>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Available balance:{" "}
          <span className="fig font-semibold text-[var(--color-ink)]">
            {formatINR(availableBalance)}
          </span>
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="flex-1 w-full">
          <Input
            label="Amount (INR)"
            name="amountInr"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter withdrawal amount"
          />
        </div>
        <div className="sm:pt-[26px]">
          <Button type="submit" loading={loading} disabled={availableBalance <= 0}>
            {loading ? "Submitting..." : "Transfer to bank"}
          </Button>
        </div>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {message ? (
        <div
          role="status"
          className="rounded-[var(--radius-input)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] px-4 py-3 flex items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-success)]"
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={17} />
          <span>{message}</span>
        </div>
      ) : null}
    </form>
  );
}
