import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ensureContributorProfile } from "@/lib/auth/profile-setup";
import { bankDetailsSchema } from "@/lib/validation/schemas";
import { encryptBankAccount } from "@/lib/crypto/bank";
import { maskAccountNumber } from "@/lib/format";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const limit = checkRateLimit(`bank:${user.id}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many bank update attempts. Wait a moment." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bankDetailsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check your bank details and retry." },
      { status: 400 }
    );
  }

  let encryptedAccount: string;
  try {
    encryptedAccount = encryptBankAccount(parsed.data.bankAccountNumber);
  } catch {
    return NextResponse.json({ error: "Payout account protection unavailable." }, { status: 500 });
  }

  const ensured = await ensureContributorProfile(supabase, user);
  if (ensured.error) {
    return NextResponse.json({ error: ensured.error }, { status: 403 });
  }

  const admin = createAdminSupabase() ?? supabase;
  const { data: updated, error } = await admin
    .from("profiles")
    .update({
      bank_holder_name: parsed.data.bankHolderName,
      bank_account_encrypted: encryptedAccount,
      bank_account_last4: maskAccountNumber(parsed.data.bankAccountNumber),
      bank_ifsc: parsed.data.bankIfsc,
      upi_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      {
        error:
          error.code === "42501"
            ? "Database permission denied on profiles table. Run supabase/migrations/003_permissions_and_rls_fix.sql in Supabase SQL Editor."
            : "Could not save bank details.",
      },
      { status: error.code === "42501" ? 403 : 500 }
    );
  }

  if (!updated) {
    return NextResponse.json(
      { error: "Profile record not found while saving bank details." },
      { status: 404 }
    );
  }

  await admin.from("notifications").insert({
    user_id: user.id,
    title: "Bank account updated",
    body: `Your payout bank details ending in ${maskAccountNumber(parsed.data.bankAccountNumber)} are saved.`,
    href: "/payment-info",
  });

  return NextResponse.json({
    ok: true,
    last4: maskAccountNumber(parsed.data.bankAccountNumber),
    ifsc: parsed.data.bankIfsc,
  });
}
