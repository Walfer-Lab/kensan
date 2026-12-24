import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { onboardingSchema } from "@/lib/validation/schemas";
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

  const limit = checkRateLimit(`onboarding:${user.id}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts. Please wait a moment." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check your details and try again." },
      { status: 400 }
    );
  }

  let encryptedAccount: string;
  try {
    encryptedAccount = encryptBankAccount(parsed.data.bankAccountNumber);
  } catch {
    return NextResponse.json({ error: "Account protection setup unavailable." }, { status: 500 });
  }

  const admin = createAdminSupabase() ?? supabase;
  const { error } = await admin
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      country: parsed.data.country,
      address_line: parsed.data.addressLine,
      city: parsed.data.city,
      state: parsed.data.state,
      postal_code: parsed.data.postalCode,
      bank_holder_name: parsed.data.bankHolderName,
      bank_account_encrypted: encryptedAccount,
      bank_account_last4: maskAccountNumber(parsed.data.bankAccountNumber),
      bank_ifsc: parsed.data.bankIfsc,
      upi_id: null,
      onboarding_completed: true,
      identity_verified: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: "Unable to save profile details." }, { status: 500 });
  }

  await admin.from("notifications").insert({
    user_id: user.id,
    title: "Profile setup complete",
    body: "Your address and payout bank details are saved. You can now open tasks inside your workspace.",
    href: "/tasks",
  });

  return NextResponse.json({ ok: true, redirectTo: "/dashboard" });
}
