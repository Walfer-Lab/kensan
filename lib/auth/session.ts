import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/types/database";

export interface UserContext {
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  unreadNotifications: number;
}

export const getUserContext = cache(async (): Promise<UserContext> => {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return { userId: null, email: null, profile: null, unreadNotifications: 0 };
  }

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { userId: null, email: null, profile: null, unreadNotifications: 0 };
    }

    const reader = createAdminSupabase() ?? supabase;
    const [{ data: profile }, { count: unreadCount }] = await Promise.all([
      reader.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      reader
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .is("read_at", null),
    ]);

    return {
      userId: user.id,
      email: user.email ?? null,
      profile: (profile as Profile | null) ?? null,
      unreadNotifications: unreadCount ?? 0,
    };
  } catch {
    return { userId: null, email: null, profile: null, unreadNotifications: 0 };
  }
});

export function buildSafeProfile(userId: string, email: string, profile: Profile | null): Profile {
  return (
    profile ?? {
      id: userId,
      email,
      full_name: null,
      phone: null,
      country: "India",
      address_line: null,
      city: null,
      state: null,
      postal_code: null,
      role: "contributor",
      referral_code: "PENDING",
      referred_by: null,
      onboarding_completed: false,
      identity_verified: false,
      bank_account_last4: null,
      bank_ifsc: null,
      bank_holder_name: null,
      upi_id: null,
      first_task_submitted_at: null,
      platform_fee_paid: false,
      wallet_balance_inr: 0,
      pending_balance_inr: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  );
}

export async function getRequiredWorkspaceContext(nextPath = "/dashboard"): Promise<{
  userId: string;
  email: string;
  profile: Profile;
  unreadNotifications: number;
}> {
  const ctx = await getUserContext();
  if (!ctx.userId || !ctx.email) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return {
    userId: ctx.userId,
    email: ctx.email,
    profile: buildSafeProfile(ctx.userId, ctx.email, ctx.profile),
    unreadNotifications: ctx.unreadNotifications,
  };
}
