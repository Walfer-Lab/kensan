import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: false }, { status: 503 });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const admin = createAdminSupabase() ?? supabase;
  const now = new Date().toISOString();

  const { error } = body.id
    ? await admin
        .from("notifications")
        .update({ read_at: now })
        .eq("id", body.id)
        .eq("user_id", user.id)
    : await admin
        .from("notifications")
        .update({ read_at: now })
        .eq("user_id", user.id)
        .is("read_at", null);

  if (error) {
    return NextResponse.json(
      {
        error:
          error.code === "42501"
            ? "Database permissions are blocking updates. Apply the Supabase permission migration."
            : "Could not update notification state.",
      },
      { status: error.code === "42501" ? 403 : 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
