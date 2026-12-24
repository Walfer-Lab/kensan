"use client";

import React, { useState } from "react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { ErrorBanner } from "@/components/ui/error-banner";
import { contactSchema } from "@/lib/validation/schemas";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<"assignments" | "payouts" | "verification" | "partnerships" | "other">(
    "assignments"
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSentMessage(null);

    const parsed = contactSchema.safeParse({ name, email, topic, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          json.error ||
            "Could not send your message right now. You can email support@kensan.tech directly."
        );
        return;
      }

      setSentMessage("Message sent. Our team will reply to your email.");
      setMessage("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 sm:p-8 flex flex-col gap-4"
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Your name"
          name="name"
          autoComplete="name"
          required
          density="app"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          required
          density="app"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <Select
        label="Topic"
        name="topic"
        density="app"
        value={topic}
        onChange={(e) =>
          setTopic(
            e.target.value as
              | "assignments"
              | "payouts"
              | "verification"
              | "partnerships"
              | "other"
          )
        }
      >
        <option value="assignments">Tasks &amp; uploads</option>
        <option value="payouts">Wallet &amp; bank withdrawals</option>
        <option value="verification">Profile &amp; account check</option>
        <option value="partnerships">Business &amp; team questions</option>
        <option value="other">Something else</option>
      </Select>

      <Textarea
        label="How can we help?"
        name="message"
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tell us what happened and include your account email."
      />

      {error ? <ErrorBanner message={error} /> : null}

      {sentMessage ? (
        <div
          role="status"
          className="rounded-[var(--radius-input)] border border-[var(--color-success)]/30 bg-[var(--color-accent-soft)] px-4 py-3 flex items-center gap-2.5 text-[length:var(--text-sm)] font-medium text-[var(--color-success)]"
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={17} />
          <span>{sentMessage}</span>
        </div>
      ) : null}

      <div>
        <Button type="submit" size="app" loading={loading}>
          {loading ? "Sending..." : "Send message"}
        </Button>
      </div>
    </form>
  );
}
