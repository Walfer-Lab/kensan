import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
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

  const admin = createAdminSupabase() ?? supabase;
  const { error } = await admin
    .from("profiles")
    .update({
      bank_holder_name: parsed.data.bankHolderName,
      bank_account_encrypted: encryptedAccount,
      bank_account_last4: maskAccountNumber(parsed.data.bankAccountNumber),
      bank_ifsc: parsed.data.bankIfsc,
      upi_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: "Unable to save bank details right now." }, { status: 500 });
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
