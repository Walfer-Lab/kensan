"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { emailOtpSchema, verifyOtpSchema } from "@/lib/validation/schemas";

interface OtpAuthCardProps {
  initialReferralCode?: string;
  nextPath?: string;
}

export function OtpAuthCard({
  initialReferralCode = "None",
  nextPath = "/dashboard",
}: OtpAuthCardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const referralCode = initialReferralCode && initialReferralCode !== "NONE" ? initialReferralCode : "None";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = emailOtpSchema.safeParse({
      email,
      referralCode: referralCode === "None" ? "" : referralCode,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Enter a valid email address.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: parsed.data.email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
          data: { referral_code: referralCode },
        },
      });

      if (otpError) {
        setError(otpError.message);
        return;
      }

      setStep("otp");
      setCooldown(45);
      toast({
        title: "Verification code sent",
        description: `Enter the 6-digit code sent to ${parsed.data.email}.`,
        tone: "success",
      });

      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "auth_otp_requested",
          properties: { has_referral: referralCode !== "None" },
        }),
      }).catch(() => {});
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = verifyOtpSchema.safeParse({
      email,
      token: otp,
      referralCode: referralCode === "None" ? "" : referralCode,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid verification code.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.token,
        type: "email",
      });

      if (verifyErr) {
        setError(verifyErr.message);
        return;
      }

      const res = await fetch("/api/auth/complete-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json().catch(() => ({}));
      const target = json?.redirectTo || nextPath;
      toast({
        title: "Verified",
        description: "Opening your Kensan workspace...",
        tone: "success",
      });
      router.push(target);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cotton-stock p-6 sm:p-8 w-full max-w-md flex flex-col gap-5">
      <div>
        <h1 className="text-[var(--text-2xl)] font-semibold text-ink">
          Continue to Kensan
        </h1>
        <p className="text-[var(--text-sm)] font-medium text-ink-2 mt-1.5">
          {step === "email"
            ? "Enter your email to sign in or create an account."
            : `Enter the 6-digit verification code sent to ${email}.`}
        </p>
      </div>

      <div className="px-3 py-2 rounded-[var(--radius-input)] bg-paper-2 border border-rule text-[var(--text-xs)] font-medium text-ink-2 flex items-center justify-between">
        <span>Referral attribution</span>
        <span className="fig font-semibold text-ink">{referralCode}</span>
      </div>

      {step === "email" ? (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-3">
          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            required
            density="marketing"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          {error ? (
            <p className="text-[var(--text-sm)] font-medium text-error" role="alert">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="marketing" loading={loading} className="w-full mt-1">
            Send verification code
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-3">
          <Input
            label="6-digit code"
            name="token"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            density="marketing"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 8))}
            placeholder="123456"
            className="fig tracking-widest"
          />

          {error ? (
            <p className="text-[var(--text-sm)] font-medium text-error" role="alert">
              {error}
            </p>
          ) : null}

          <Button type="submit" size="marketing" loading={loading} className="w-full mt-1">
            Verify &amp; continue
          </Button>

          <div className="flex items-center justify-between pt-2 text-[var(--text-xs)] font-medium text-muted">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError(null);
              }}
              className="underline hover:text-ink cursor-pointer"
            >
              Change email
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={handleSendOtp}
              className="underline hover:text-ink disabled:opacity-50 cursor-pointer"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
