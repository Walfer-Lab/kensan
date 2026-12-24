"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { onboardingSchema } from "@/lib/validation/schemas";
import { COUNTRIES, getCountryByName } from "@/lib/data/locations";

export function OnboardingForm({
  initialFullName = "",
  initialPhone = "",
  initialCountry = "India",
  initialState = "",
  initialAddressLine = "",
  initialCity = "",
  initialPostalCode = "",
}: {
  initialFullName?: string;
  initialPhone?: string;
  initialCountry?: string;
  initialState?: string;
  initialAddressLine?: string;
  initialCity?: string;
  initialPostalCode?: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [country, setCountry] = useState(initialCountry || "India");
  const activeCountry = getCountryByName(country);
  const [stateName, setStateName] = useState(initialState || activeCountry.states[0] || "");
  const [addressLine, setAddressLine] = useState(initialAddressLine);
  const [city, setCity] = useState(initialCity);
  const [postalCode, setPostalCode] = useState(initialPostalCode);

  const [bankHolderName, setBankHolderName] = useState(initialFullName);
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [confirmBankAccountNumber, setConfirmBankAccountNumber] = useState("");
  const [bankIfsc, setBankIfsc] = useState("");
  const [consentAccurate, setConsentAccurate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCountryChange(nextCountryName: string) {
    setCountry(nextCountryName);
    const nextCountry = getCountryByName(nextCountryName);
    setStateName(nextCountry.states[0] || "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = onboardingSchema.safeParse({
      fullName,
      phone,
      country,
      state: stateName,
      addressLine,
      city,
      postalCode,
      bankHolderName,
      bankAccountNumber,
      confirmBankAccountNumber,
      bankIfsc,
      consentAccurate,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check all required fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Could not save your details right now.");
        return;
      }

      router.push(json.redirectTo || "/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 sm:p-8 flex flex-col gap-7"
      noValidate
    >
      <div className="flex flex-col gap-4 pb-6 border-b border-[var(--color-rule)]">
        <div>
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            1. Personal identity &amp; contact
          </h2>
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
            Enter your full legal name and active mobile number. Fake names or placeholder numbers
            will fail verification.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full legal name"
            name="fullName"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="First and last name (as on ID)"
          />
          <Input
            label="Mobile number"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={`${activeCountry.dialCode} 98234 56789`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 pb-6 border-b border-[var(--color-rule)]">
        <div>
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            2. Residential address
          </h2>
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
            Select your country and state, then provide your current street address.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Country"
            name="country"
            value={country}
            onChange={(e) => handleCountryChange(e.target.value)}
          >
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select
            label="State / Province"
            name="state"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
          >
            {activeCountry.states.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>

          <div className="sm:col-span-2">
            <Input
              label="Street address"
              name="addressLine"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="House / Flat no., Street, Locality"
            />
          </div>

          <Input
            label="City"
            name="city"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Bengaluru"
          />
          <Input
            label="PIN / Postal code"
            name="postalCode"
            required
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            placeholder="560001"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 pb-6 border-b border-[var(--color-rule)]">
        <div>
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            3. Bank account for payouts
          </h2>
          <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1">
            Payouts settle strictly by bank transfer to an account held in your own legal name.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Account holder name"
            name="bankHolderName"
            required
            value={bankHolderName}
            onChange={(e) => setBankHolderName(e.target.value)}
            placeholder="Full name registered at bank"
          />
          <Input
            label="IFSC code"
            name="bankIfsc"
            required
            value={bankIfsc}
            onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
            placeholder="HDFC0001234"
          />
          <Input
            label="Bank account number"
            name="bankAccountNumber"
            inputMode="numeric"
            required
            value={bankAccountNumber}
            onChange={(e) => setBankAccountNumber(e.target.value.replace(/\D/g, ""))}
            placeholder="9 to 18 digits"
          />
          <Input
            label="Confirm account number"
            name="confirmBankAccountNumber"
            inputMode="numeric"
            required
            value={confirmBankAccountNumber}
            onChange={(e) => setConfirmBankAccountNumber(e.target.value.replace(/\D/g, ""))}
            placeholder="Re-enter account number"
          />
        </div>
      </div>

      <label className="flex items-start gap-3 text-[length:var(--text-sm)] text-[var(--color-ink-2)] cursor-pointer">
        <input
          type="checkbox"
          checked={consentAccurate}
          onChange={(e) => setConsentAccurate(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[var(--color-accent)]"
        />
        <span>
          I confirm that my legal name, active phone number, address, and bank account are accurate
          and belong solely to me.
        </span>
      </label>

      {error ? <ErrorBanner message={error} /> : null}

      <div>
        <Button type="submit" size="app" loading={loading}>
          {loading ? "Saving details..." : "Complete verification setup"}
        </Button>
      </div>
    </form>
  );
}
