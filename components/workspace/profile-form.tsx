"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { ErrorBanner } from "@/components/ui/error-banner";
import { COUNTRIES, getCountryByName } from "@/lib/data/locations";
import { profileUpdateSchema } from "@/lib/validation/schemas";

export function ProfileForm({
  initialFullName,
  initialPhone,
  initialCountry,
  initialState,
  initialAddressLine,
  initialCity,
  initialPostalCode,
}: {
  initialFullName: string;
  initialPhone: string;
  initialCountry: string;
  initialState: string;
  initialAddressLine: string;
  initialCity: string;
  initialPostalCode: string;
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
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  function handleCountryChange(nextCountryName: string) {
    setCountry(nextCountryName);
    const nextCountry = getCountryByName(nextCountryName);
    setStateName(nextCountry.states[0] || "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    const parsed = profileUpdateSchema.safeParse({
      fullName,
      phone,
      country,
      state: stateName,
      addressLine,
      city,
      postalCode,
    });
    if (!parsed.success) {
      setStatus({
        tone: "error",
        text: parsed.error.issues[0]?.message || "Check your profile details.",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ tone: "error", text: json.error || "Could not update profile." });
        return;
      }
      setStatus({ tone: "success", text: "Profile and address updated." });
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Full legal name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="First and last name"
          required
        />
        <Input
          label="Mobile number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={`${activeCountry.dialCode} 98234 56789`}
          required
        />

        <Select
          label="Country"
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
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            placeholder="House / Flat no., Street, Locality"
            required
          />
        </div>

        <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
        <Input
          label="PIN / Postal code"
          value={postalCode}
          onChange={(e) => setPostalCode(e.target.value)}
          placeholder="560001"
          required
        />
      </div>

      {status?.tone === "error" ? <ErrorBanner message={status.text} /> : null}

      {status?.tone === "success" ? (
        <div
          role="status"
          className="rounded-[var(--radius-input)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] px-4 py-3 flex items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-success)]"
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={17} />
          <span>{status.text}</span>
        </div>
      ) : null}

      <div>
        <Button type="submit" loading={loading}>
          {loading ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
