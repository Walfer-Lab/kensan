import { cookies } from "next/headers";
import crypto from "node:crypto";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createAdminSupabase } from "@/lib/supabase/admin";

function generateReferralCode(email: string): string {
  const prefix = email
    .split("@")[0]
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, "K");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}${suffix}`;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "member";
  const visible = local.slice(0, 2);
  return `${visible}•••@${domain}`;
}

export async function ensureContributorProfile(
  sessionClient: SupabaseClient,
  user: User
): Promise<{ redirectTo: string }> {
  if (!user.email) {
    return { redirectTo: "/dashboard" };
  }

  const admin = createAdminSupabase() ?? sessionClient;

  try {
    const { data: existing } = await admin
      .from("profiles")
      .select("id, onboarding_completed, referral_code, referred_by")
      .eq("id", user.id)
      .maybeSingle();

    if (existing) {
      return {
        redirectTo: existing.onboarding_completed ? "/dashboard" : "/onboarding",
      };
    }

    const cookieStore = await cookies();
    const rawCookieRef = cookieStore.get("kensan_ref")?.value?.trim().toUpperCase();
    const metaRef = String(user.user_metadata?.referral_code || "").trim().toUpperCase();
    const candidateRef =
      rawCookieRef && rawCookieRef !== "NONE" && /^[A-Z0-9]{4,16}$/.test(rawCookieRef)
        ? rawCookieRef
        : metaRef && metaRef !== "NONE" && /^[A-Z0-9]{4,16}$/.test(metaRef)
          ? metaRef
          : null;

    let validReferrerId: string | null = null;
    let resolvedReferredBy: string | null = null;

    if (candidateRef) {
      const { data: referrer } = await admin
        .from("profiles")
        .select("id, referral_code")
        .eq("referral_code", candidateRef)
        .maybeSingle();

      if (referrer && referrer.id !== user.id) {
        validReferrerId = referrer.id;
        resolvedReferredBy = referrer.referral_code;
      }
    }

    const ownCode = generateReferralCode(user.email);

    const { error: insertErr } = await admin.from("profiles").insert({
      id: user.id,
      email: user.email,
      referral_code: ownCode,
      referred_by: resolvedReferredBy,
    });

    if (!insertErr && validReferrerId) {
      await admin.from("referrals").insert({
        referrer_id: validReferrerId,
        referred_user_id: user.id,
        referred_email_masked: maskEmail(user.email),
        status: "active",
      });
    }

    return { redirectTo: "/onboarding" };
  } catch {
    return { redirectTo: "/onboarding" };
  }
}
