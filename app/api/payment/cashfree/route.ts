import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { getCashfreeConfig, getSiteUrl } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const limit = checkRateLimit(`cashfree:${user.id}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many verification attempts. Please wait." }, { status: 429 });
  }

  const cf = getCashfreeConfig();
  if (!cf.configured || !cf.appId || !cf.secretKey) {
    return NextResponse.json(
      { error: "Verification checkout is not enabled in this environment yet." },
      { status: 503 }
    );
  }

  const admin = createAdminSupabase() ?? supabase;
  const { data: prof } = await admin
    .from("profiles")
    .select("phone, platform_fee_paid")
    .eq("id", user.id)
    .maybeSingle();

  if (prof?.platform_fee_paid) {
    return NextResponse.json({ error: "Your account is already verified." }, { status: 409 });
  }

  const digits = String(prof?.phone || "").replace(/\D/g, "");
  if (digits.length < 10) {
    return NextResponse.json(
      { error: "Save a valid mobile number in Settings before verifying." },
      { status: 400 }
    );
  }
  const customerPhone = digits.slice(-10);

  const orderId = `KENSAN_${user.id.slice(0, 8)}_${Date.now()}`;
  const siteUrl = getSiteUrl();

  try {
    const res = await fetch(`${cf.baseUrl}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": "2023-08-01",
        "x-client-id": cf.appId,
        "x-client-secret": cf.secretKey,
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        order_id: orderId,
        order_amount: 199,
        order_currency: "INR",
        customer_details: {
          customer_id: user.id,
          customer_email: user.email,
          customer_phone: customerPhone,
        },
        order_meta: {
          return_url: `${siteUrl}/platform-fee?order_id={order_id}`,
        },
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Could not start verification checkout." }, { status: 502 });
    }

    const data = await res.json();
    return NextResponse.json({
      orderId: data.order_id,
      paymentSessionId: data.payment_session_id,
      env: cf.env,
    });
  } catch {
    return NextResponse.json(
      { error: "Payment service timed out. Please try again." },
      { status: 504 }
    );
  }
}
