"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { CodeInput } from "@/components/hairline/code-input";
import { emailOtpSchema, verifyOtpSchema } from "@/lib/validation/schemas";

function resolveErrorFromCode(code: string | null): string | null {
  if (!code) return null;
  if (code === "verification_failed") {
    return "That confirmation link expired or was already used. Request a fresh code below.";
  }
  if (code === "auth_unavailable") {
    return "Sign-in is temporarily unavailable.";
  }
  return "Could not complete sign-in. Please request a fresh code.";
}

function readCookieRef(): string {
  if (typeof document === "undefined") return "None";
  const m = document.cookie.match(/(?:^|;\s*)kensan_ref=([^;]+)/);
  const raw = m ? decodeURIComponent(m[1]).trim().toUpperCase() : "";
  return raw && raw !== "NONE" && /^[A-Z0-9]{4,16}$/.test(raw) ? raw : "None";
}

function OtpAuthCardInner({
  initialReferralCode = "None",
  nextPath = "/dashboard",
  initialError = null,
}: {
  initialReferralCode?: string;
  nextPath?: string;
  initialError?: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramRef = searchParams.get("ref")?.trim().toUpperCase();
  const referralCode =
    paramRef && paramRef !== "NONE" && /^[A-Z0-9]{4,16}$/.test(paramRef)
      ? paramRef
      : initialReferralCode && initialReferralCode !== "NONE"
        ? initialReferralCode
        : "None";

  const paramNext = searchParams.get("next")?.trim();
  const resolvedNext =
    paramNext && paramNext.startsWith("/") && !paramNext.startsWith("//")
      ? paramNext
      : nextPath;

  const urlError = resolveErrorFromCode(searchParams.get("error"));

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? urlError);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const res = await fetch("/api/auth/complete-signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }).catch(() => null);
        const json = res ? await res.json().catch(() => ({})) : {};
        const target = json?.redirectTo || resolvedNext;
        router.push(target);
        router.refresh();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [resolvedNext, router]);

  async function requestOtp(targetEmail: string): Promise<boolean> {
    setError(null);
    const activeRef = referralCode !== "None" ? referralCode : readCookieRef();
    const parsed = emailOtpSchema.safeParse({
      email: targetEmail,
      referralCode: activeRef === "None" ? "" : activeRef,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please enter a valid email address.");
      return false;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Sign-in is temporarily unavailable.");
      return false;
    }

    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: parsed.data.email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(
            resolvedNext
          )}`,
          data: { referral_code: activeRef },
        },
      });

      if (otpError) {
        setError(otpError.message);
        return false;
      }

      setStep("otp");
      setStatusMessage(
        `Verification email sent to ${parsed.data.email}. Enter the 6-digit code below or click the confirmation link.`
      );
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "auth_otp_requested",
          properties: { has_referral: activeRef !== "None" },
        }),
      }).catch(() => {});
      return true;
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    await requestOtp(email);
  }

  async function handleVerifyCode(code: string): Promise<boolean> {
    setError(null);
    const activeRef = referralCode !== "None" ? referralCode : readCookieRef();
    const parsed = verifyOtpSchema.safeParse({
      email,
      token: code,
      referralCode: activeRef === "None" ? "" : activeRef,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your 6-digit code.");
      return false;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Sign-in is unavailable right now.");
      return false;
    }

    let verifyErr = (
      await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.token,
        type: "email",
      })
    ).error;

    if (verifyErr) {
      const signupAttempt = await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.token,
        type: "signup",
      });
      if (!signupAttempt.error) {
        verifyErr = null;
      }
    }

    if (verifyErr) {
      setError(verifyErr.message);
      return false;
    }

    const res = await fetch("/api/auth/complete-signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const json = await res.json().catch(() => ({}));
    const target = json?.redirectTo || resolvedNext;
    setTimeout(() => {
      router.push(target);
      router.refresh();
    }, 550);
    return true;
  }

  return (
    <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 sm:p-8 flex flex-col gap-5">
      <div>
        <h2 className="text-[length:var(--text-xl)] font-display font-semibold text-[var(--color-ink)]">
          {step === "email" ? "Sign in or create account" : "Check your email"}
        </h2>
        <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] mt-1.5 leading-relaxed">
          {step === "email"
            ? "Enter your email address to access your contributor workspace."
            : statusMessage || `Enter the 6-digit code sent to ${email}.`}
        </p>
      </div>

      {referralCode !== "None" ? (
        <div className="px-3.5 py-2 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[length:var(--text-xs)] font-medium text-[var(--color-ink-2)] flex items-center justify-between">
          <span>Invite code applied</span>
          <span className="fig font-semibold text-[var(--color-ink)]">{referralCode}</span>
        </div>
      ) : null}

      {step === "email" ? (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-3" noValidate>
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

          {error ? <ErrorBanner message={error} /> : null}

          <Button type="submit" size="app" loading={loading} className="w-full mt-1">
            {loading ? "Sending code..." : "Continue with email"}
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <CodeInput
            autoFocus
            groups={[3, 3]}
            resendAfter={45}
            onComplete={handleVerifyCode}
            onResend={() => requestOtp(email)}
          />

          {error ? <ErrorBanner message={error} /> : null}

          <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between text-[length:var(--text-xs)] font-medium text-[var(--color-muted)]">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError(null);
              }}
              className="underline hover:text-[var(--color-ink)] cursor-pointer"
            >
              Change email
            </button>
            <span>Valid for 60 min</span>
          </div>
        </div>
      )}
    </div>
  );
}

function OtpAuthCardFallback() {
  return (
    <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 sm:p-8 flex flex-col gap-5">
      <div>
        <h2 className="text-[length:var(--text-xl)] font-display font-semibold text-[var(--color-ink)]">
          Sign in or create account
        </h2>
        <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] mt-1.5 leading-relaxed">
          Enter your email address to access your contributor workspace.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Input label="Email address" name="email" type="email" placeholder="you@example.com" disabled />
        <Button type="button" size="app" disabled className="w-full mt-1">
          Continue with email
        </Button>
      </div>
    </div>
  );
}

export function OtpAuthCard(props: {
  initialReferralCode?: string;
  nextPath?: string;
  initialError?: string | null;
}) {
  return (
    <Suspense fallback={<OtpAuthCardFallback />}>
      <OtpAuthCardInner {...props} />
    </Suspense>
  );
}
