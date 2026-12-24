"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { ErrorBanner } from "@/components/ui/error-banner";
import { bankDetailsSchema } from "@/lib/validation/schemas";

export function BankDetailsForm({ initialHolderName = "" }: { initialHolderName?: string }) {
  const router = useRouter();
  const [bankHolderName, setBankHolderName] = useState(initialHolderName);
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [confirmBankAccountNumber, setConfirmBankAccountNumber] = useState("");
  const [bankIfsc, setBankIfsc] = useState("");
  const [consentAccurate, setConsentAccurate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedMessage(null);

    const parsed = bankDetailsSchema.safeParse({
      bankHolderName,
      bankAccountNumber,
      confirmBankAccountNumber,
      bankIfsc,
      consentAccurate,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check all bank account fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/bank-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Could not update bank details.");
        return;
      }

      setBankAccountNumber("");
      setConfirmBankAccountNumber("");
      setSavedMessage(`Bank account ending in ${json.last4} updated.`);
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
          Add or update bank account
        </h2>
        <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
          Use an account held in your own full legal name for domestic payouts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Account holder name"
          value={bankHolderName}
          onChange={(e) => setBankHolderName(e.target.value)}
          placeholder="First and last name at bank"
          required
        />
        <Input
          label="IFSC code"
          value={bankIfsc}
          onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
          placeholder="HDFC0001234"
          required
        />
        <Input
          label="Account number"
          inputMode="numeric"
          value={bankAccountNumber}
          onChange={(e) => setBankAccountNumber(e.target.value.replace(/\D/g, ""))}
          placeholder="9 to 18 digits"
          required
        />
        <Input
          label="Confirm account number"
          inputMode="numeric"
          value={confirmBankAccountNumber}
          onChange={(e) => setConfirmBankAccountNumber(e.target.value.replace(/\D/g, ""))}
          placeholder="Re-enter account number"
          required
        />
      </div>

      <label className="flex items-start gap-2.5 text-[length:var(--text-xs)] text-[var(--color-ink-2)] cursor-pointer">
        <input
          type="checkbox"
          checked={consentAccurate}
          onChange={(e) => setConsentAccurate(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
        />
        <span>I confirm this bank account belongs strictly to me and matches my legal name.</span>
      </label>

      {error ? <ErrorBanner message={error} /> : null}

      {savedMessage ? (
        <div
          role="status"
          className="rounded-[var(--radius-input)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] px-4 py-3 flex items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-success)]"
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={17} />
          <span>{savedMessage}</span>
        </div>
      ) : null}

      <div>
        <Button type="submit" loading={loading}>
          {loading ? "Updating..." : "Save bank account"}
        </Button>
      </div>
    </form>
  );
}
