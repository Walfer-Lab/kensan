import React, { Suspense } from "react";
import { cookies } from "next/headers";
import { PublicPageShell } from "@/components/layout/public-page-shell";
import { OtpAuthCard } from "@/components/auth/otp-auth-card";

export const metadata = {
  title: "Continue with email",
  description: "Sign in or create your Kensan account with a one-time email code.",
};

async function UnifiedAuthContent({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; next?: string }>;
}) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const cookieRef = cookieStore.get("kensan_ref")?.value?.trim();
  const paramRef = params.ref?.trim().toUpperCase();

  // Only take referral from link if cookie is not already filled with a real code
  let resolvedRef = "None";
  if (cookieRef && cookieRef !== "None" && cookieRef !== "NONE") {
    resolvedRef = cookieRef.toUpperCase();
  } else if (paramRef && paramRef !== "NONE" && /^[A-Z0-9]{4,16}$/.test(paramRef)) {
    resolvedRef = paramRef;
  }

  return <OtpAuthCard initialReferralCode={resolvedRef} nextPath={params.next || "/dashboard"} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; next?: string }>;
}) {
  return (
    <PublicPageShell>
      <section className="desk-surface py-14 sm:py-20 min-h-[72dvh] flex items-center">
        <div className="container flex flex-col lg:grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-3">
            <h1 className="text-[var(--text-display-s)] text-ink">
              One email code. No passwords.
            </h1>
            <p className="lead font-medium text-ink-2">
              Sign in or register through the same verified email passcode flow.
            </p>
          </div>
          <div className="lg:col-span-6 flex justify-center lg:justify-end w-full">
            <Suspense fallback={<div className="cotton-stock p-8 w-full max-w-md h-80 animate-pulse" />}>
              <UnifiedAuthContent searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
