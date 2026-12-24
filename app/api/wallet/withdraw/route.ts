import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { withdrawalSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`withdraw:ip:${ip}`, 10, 60_000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many payout requests. Wait a moment and retry." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Service temporarily unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  const userLimit = checkRateLimit(`withdraw:user:${user.id}`, 5, 60_000);
  if (!userLimit.allowed) {
    return NextResponse.json(
      { error: "Too many payout requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(userLimit.retryAfterSec) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = withdrawalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a valid payout amount." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase() ?? supabase;
  const { data: profile, error: profileErr } = await admin
    .from("profiles")
    .select("wallet_balance_inr, bank_account_last4, bank_ifsc")
    .eq("id", user.id)
    .maybeSingle();

  if (profileErr) {
    return NextResponse.json(
      {
        error:
          profileErr.code === "42501"
            ? "Database permission denied on profiles table. Run supabase/migrations/003_permissions_and_rls_fix.sql in Supabase SQL Editor."
            : "Unable to load profile for withdrawal.",
      },
      { status: profileErr.code === "42501" ? 403 : 500 }
    );
  }

  if (!profile) {
    return NextResponse.json({ error: "Account profile not found." }, { status: 404 });
  }

  if (!profile.bank_account_last4 || !profile.bank_ifsc) {
    return NextResponse.json({ error: "Add verified bank account details first." }, { status: 400 });
  }

  const currentBalance = Number(profile.wallet_balance_inr);
  if (!Number.isFinite(currentBalance) || currentBalance < parsed.data.amountInr) {
    return NextResponse.json({ error: "Amount exceeds your available balance." }, { status: 400 });
  }

  const remaining = currentBalance - parsed.data.amountInr;

  // Atomic balance compare-and-set to prevent concurrent double withdrawals.
  const { data: updatedRow, error: updateErr } = await admin
    .from("profiles")
    .update({ wallet_balance_inr: remaining, updated_at: new Date().toISOString() })
    .eq("id", user.id)
    .eq("wallet_balance_inr", currentBalance)
    .select("wallet_balance_inr")
    .maybeSingle();

  if (updateErr) {
    return NextResponse.json({ error: "Unable to process payout request right now." }, { status: 500 });
  }

  if (!updatedRow) {
    return NextResponse.json(
      { error: "Your balance changed while submitting. Please refresh and retry." },
      { status: 409 }
    );
  }

  const { error: txErr } = await admin.from("wallet_transactions").insert({
    user_id: user.id,
    type: "withdrawal",
    amount_inr: -parsed.data.amountInr,
    status: "pending",
    description: `Bank transfer to ${profile.bank_account_last4} (${profile.bank_ifsc})`,
  });

  if (txErr) {
    await admin
      .from("profiles")
      .update({ wallet_balance_inr: currentBalance, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    return NextResponse.json({ error: "Unable to record payout request." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, remainingBalance: remaining });
}
