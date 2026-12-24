import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ensureContributorProfile } from "@/lib/auth/profile-setup";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function PATCH(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ error: "Service unavailable" }, { status: 503 });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const limit = checkRateLimit(`profile:${user.id}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many updates. Please wait a moment." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 }
    );
  }

  const ensured = await ensureContributorProfile(supabase, user);
  if (ensured.error) {
    return NextResponse.json({ error: ensured.error }, { status: 403 });
  }

  const admin = createAdminSupabase() ?? supabase;
  const { data: updated, error } = await admin
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      country: parsed.data.country,
      address_line: parsed.data.addressLine,
      city: parsed.data.city,
      state: parsed.data.state,
      postal_code: parsed.data.postalCode,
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
            : "Could not save profile changes.",
      },
      { status: error.code === "42501" ? 403 : 500 }
    );
  }

  if (!updated) {
    return NextResponse.json(
      { error: "Profile record was not updated. Please try signing out and back in." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
