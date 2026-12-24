import React, { Suspense } from "react";
import { getRequiredWorkspaceContext } from "@/lib/auth/session";
import { OnboardingForm } from "@/components/workspace/onboarding-form";
import { PageLoader } from "@/components/ui/loader";

export const metadata = {
  title: "Profile setup",
};

async function OnboardingBody() {
  const { profile } = await getRequiredWorkspaceContext("/onboarding");

  return (
    <div className="max-w-3xl flex flex-col gap-6 font-medium">
      <div className="pb-5 border-b border-[var(--color-rule)]">
        <h1 className="font-display font-semibold text-[length:var(--text-xl)] text-[var(--color-ink)]">
          Contributor setup
        </h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
          Verify your legal name, mobile number, current address, and bank account details.
        </p>
      </div>

      <OnboardingForm
        initialFullName={profile.full_name ?? ""}
        initialPhone={profile.phone ?? ""}
        initialCountry={profile.country ?? "India"}
        initialState={profile.state ?? ""}
        initialAddressLine={profile.address_line ?? ""}
        initialCity={profile.city ?? ""}
        initialPostalCode={profile.postal_code ?? ""}
      />
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading setup..." />}>
      <OnboardingBody />
    </Suspense>
  );
}
