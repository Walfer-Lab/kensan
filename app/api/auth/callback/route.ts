import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/env";
import { ensureContributorProfile } from "@/lib/auth/profile-setup";

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");
  const next = searchParams.get("next") || "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  const siteUrl = getSiteUrl();

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.redirect(`${siteUrl}/login?error=auth_unavailable`);
  }

  let verified = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      verified = true;
    }
  } else if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeParam as EmailOtpType,
    });
    if (!error) {
      verified = true;
    }
  }

  if (verified) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { redirectTo } = await ensureContributorProfile(supabase, user);
      const destination =
        redirectTo === "/onboarding"
          ? "/onboarding"
          : safeNext;
      return NextResponse.redirect(`${siteUrl}${destination}`);
    }

    return NextResponse.redirect(`${siteUrl}${safeNext}`);
  }

  return NextResponse.redirect(`${siteUrl}/login?error=verification_failed`);
}
